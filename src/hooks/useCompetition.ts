import { useState, useEffect, useRef } from 'react';
import { getSupabaseClient } from '../lib/supabase';
import { calculateScore } from '../lib/scoring';

const TABLE  = 'competitions';
const ROW_ID = 1;

export function useCompetition() {
  const supabase    = useRef(getSupabaseClient()).current;
  const mounted     = useRef(true);
  const startedAtRef = useRef<string | null>(null);

  // ── competition state ────────────────────────────────────────────
  const [status,          setStatus]     = useState<'waiting'|'active'|'paused'|'expired'>('waiting');
  const [material,        setMaterial]   = useState('');
  const [referenceWeight, setRefWeight]  = useState(0);
  const [drawingUrl,      setDrawingUrl] = useState<string | null>(null);
  const [elapsed,         setElapsed]    = useState(0);
  const [startedAt,       setStartedAt]  = useState<string | null>(null);

  // ── participant / leaderboard state ──────────────────────────────
  const [participantCount, setParticipantCount] = useState(0);
  const [submissionCount,  setSubmissionCount]  = useState(0);
  const [leaderboard,      setLeaderboard]      = useState<any[]>([]);
  const [isLoading,        setIsLoading]        = useState(true);
  const [isSubmitting,     setIsSubmitting]     = useState(false);

  // ── keep ref in sync so timer interval never reads stale closure ─
  startedAtRef.current = startedAt;

  // ── apply DB row to state ────────────────────────────────────────
  const applyRow = (data: any) => {
    if (!data || !mounted.current) return;
    const s  = (data.status || 'waiting') as typeof status;
    const sa = data.started_at ?? null;
    setStatus(s);
    setMaterial(data.material || '');
    setRefWeight(data.reference_weight || 0);
    setDrawingUrl(data.drawing_url ?? null);
    setStartedAt(sa);
    if (s === 'active' && sa) {
      setElapsed(Math.max(0, Math.floor((Date.now() - new Date(sa).getTime()) / 1000)));
    } else {
      setElapsed(data.elapsed ?? 0);
    }
  };

  // ── loaders ──────────────────────────────────────────────────────
  const loadCompetition = async () => {
    const { data, error } = await supabase.from(TABLE).select('*').eq('id', ROW_ID).single();
    if (error) { console.error('loadCompetition:', error); return; }
    applyRow(data);
  };

  const loadCounts = async () => {
    const { data } = await supabase.from('participants').select('has_submitted');
    if (!mounted.current || !data) return;
    setParticipantCount(data.length);
    setSubmissionCount(data.filter((r: any) => r.has_submitted).length);
  };

  const loadLeaderboard = async () => {
    const { data } = await supabase
      .from('participants')
      .select('name, college, score, time_submitted, submitted_weight')
      .eq('has_submitted', true)
      .order('score', { ascending: false })
      .order('time_submitted', { ascending: true });
    if (!mounted.current || !data) return;
    setLeaderboard(data.map((r: any, i: number) => ({
      rank: i + 1,
      name: r.name,
      college: r.college || '',
      weightSubmitted: r.submitted_weight || 0,
      score: Math.round(r.score || 0),
      time: r.time_submitted ? new Date(r.time_submitted).toLocaleTimeString() : '-',
    })));
  };

  const loadAll = async () => {
    setIsLoading(true);
    await Promise.all([loadCompetition(), loadCounts(), loadLeaderboard()]);
    if (mounted.current) setIsLoading(false);
  };

  // ── mount: initial load + realtime ──────────────────────────────
  useEffect(() => {
    mounted.current = true;
    loadAll();

    const compCh = supabase
      .channel('comp_ch')
      .on('postgres_changes',
        { event: '*', schema: 'public', table: TABLE, filter: `id=eq.${ROW_ID}` },
        (payload) => { if (mounted.current) applyRow(payload.new); }
      )
      .subscribe();

    const partCh = supabase
      .channel('part_ch')
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'participants' },
        () => { if (mounted.current) { loadCounts(); loadLeaderboard(); } }
      )
      .subscribe();

    return () => {
      mounted.current = false;
      supabase.removeChannel(compCh);
      supabase.removeChannel(partCh);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── timer tick ──────────────────────────────────────────────────
  useEffect(() => {
    if (status !== 'active' || !startedAt) return;
    const tick = () => {
      if (!mounted.current || !startedAtRef.current) return;
      setElapsed(Math.max(0, Math.floor(
        (Date.now() - new Date(startedAtRef.current).getTime()) / 1000
      )));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [status, startedAt]); // eslint-disable-line react-hooks/exhaustive-deps

  const fmt = (s: number) =>
    `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

  // ── competition mutations ─────────────────────────────────────────
  const start = async (mat: string, refWeight: number) => {
    const now = new Date().toISOString();
    const { error } = await supabase.from(TABLE).update({
      status: 'active', material: mat, reference_weight: refWeight,
      started_at: now, elapsed: 0, paused_at: null, updated_at: now,
    }).eq('id', ROW_ID);
    if (error) throw error;
    setStatus('active'); setMaterial(mat); setRefWeight(refWeight);
    setStartedAt(now); setElapsed(0);
  };

  const pause = async () => {
    const frozen = startedAt
      ? Math.floor((Date.now() - new Date(startedAt).getTime()) / 1000)
      : elapsed;
    const { error } = await supabase.from(TABLE).update({
      status: 'paused', elapsed: frozen,
      paused_at: new Date().toISOString(), updated_at: new Date().toISOString(),
    }).eq('id', ROW_ID);
    if (error) throw error;
    setStatus('paused'); setElapsed(frozen);
  };

  const resume = async () => {
    const adjusted = new Date(Date.now() - elapsed * 1000).toISOString();
    const { error } = await supabase.from(TABLE).update({
      status: 'active', started_at: adjusted,
      paused_at: null, updated_at: new Date().toISOString(),
    }).eq('id', ROW_ID);
    if (error) throw error;
    setStartedAt(adjusted); setStatus('active');
  };

  const stop = async () => {
    const frozen = startedAt
      ? Math.floor((Date.now() - new Date(startedAt).getTime()) / 1000)
      : elapsed;
    const { error } = await supabase.from(TABLE).update({
      status: 'expired', elapsed: frozen, updated_at: new Date().toISOString(),
    }).eq('id', ROW_ID);
    if (error) throw error;
    setStatus('expired'); setElapsed(frozen);
  };

  const reset = async () => {
    // RPC guarantees NULLs are written server-side
    const { error: rpcErr } = await supabase.rpc('reset_competition');
    if (rpcErr) {
      // fallback direct update
      const { error } = await supabase.from(TABLE).update({
        status: 'waiting', material: '', reference_weight: 0,
        drawing_url: null, elapsed: 0, started_at: null, paused_at: null,
      }).eq('id', ROW_ID);
      if (error) throw error;
    }
    // Clear participant submissions (keep rows, reset fields)
    await supabase.from('participants').update({
      submitted_weight: null, file_url: null, score: null,
      weight_score: null, time_score: null, time_taken: null,
      weight_delta: null, time_submitted: null, has_submitted: false,
    }).neq('id', 0);

    setStatus('waiting'); setMaterial(''); setRefWeight(0);
    setDrawingUrl(null); setStartedAt(null); setElapsed(0);
    await loadAll();
  };

  const deleteAllParticipants = async () => {
    const { error } = await supabase.from('participants').delete().neq('id', 0);
    if (error) throw error;
    await loadAll();
  };

  const uploadDrawing = async (file: File) => {
    const path = `drawings/${Date.now()}_${file.name}`;
    const { error: ue } = await supabase.storage.from('admin-drawing').upload(path, file);
    if (ue) throw new Error(`Drawing upload failed: ${ue.message}`);
    const { data: u } = supabase.storage.from('admin-drawing').getPublicUrl(path);
    const { error: de } = await supabase.from(TABLE)
      .update({ drawing_url: u.publicUrl }).eq('id', ROW_ID);
    if (de) throw de;
    setDrawingUrl(u.publicUrl);
  };

  const updateMaterial = async (mat: string, weight?: number) => {
    const p: any = { material: mat };
    if (weight !== undefined) p.reference_weight = weight;
    const { error } = await supabase.from(TABLE).update(p).eq('id', ROW_ID);
    if (error) throw error;
  };

  // ── participant mutations ─────────────────────────────────────────
  const registerParticipant = async (name: string, email: string, college: string) => {
    const { data: existing } = await supabase
      .from('participants').select('*').eq('email', email).maybeSingle();
    if (existing) return existing;
    const { data, error } = await supabase
      .from('participants')
      .insert([{ name, email, college, has_submitted: false }])
      .select().single();
    if (error) throw error;
    return data;
  };

  const getParticipant = async (email: string) => {
    const { data } = await supabase
      .from('participants').select('*').eq('email', email).maybeSingle();
    return data;
  };

  const submitCAD = async (email: string, file: File, weight: number) => {
    setIsSubmitting(true);
    try {
      const participant = await getParticipant(email);
      if (!participant) throw new Error('Participant not found. Please log in again.');
      if (participant.has_submitted) throw new Error('You have already submitted!');
      if (!startedAtRef.current) throw new Error('Competition has not started.');

      // Score calculation
      const scoreResult = calculateScore({
        submittedWeight: weight,
        referenceWeight,
        submissionTime: new Date(),
        competitionStartTime: new Date(startedAtRef.current),
        maxTimeSeconds: 1800,
      });

      // Upload CAD file
      const ext = file.name.split('.').pop();
      const safe = participant.name.replace(/[^a-zA-Z0-9]/g, '_');
      const fileName = `${participant.id}_${Date.now()}_${safe}.${ext}`;
      const { error: ue } = await supabase.storage.from('submissions').upload(fileName, file);
      if (ue) throw new Error(`File upload failed: ${ue.message}`);
      const { data: u } = supabase.storage.from('submissions').getPublicUrl(fileName);

      // Save to DB
      const { error: de } = await supabase.from('participants').update({
        submitted_weight: weight,
        file_url: u.publicUrl,
        score: scoreResult.totalScore,
        weight_score: scoreResult.weightScore,
        time_score: scoreResult.timeScore,
        time_taken: scoreResult.timeTakenSeconds,
        weight_delta: scoreResult.weightDelta,
        time_submitted: new Date().toISOString(),
        has_submitted: true,
      }).eq('id', participant.id);
      if (de) throw new Error(`Failed to save submission: ${de.message}`);

      return { success: true, score: scoreResult.totalScore };
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    // competition
    status, material, referenceWeight, drawingUrl, elapsed, startedAt,
    formattedTime: fmt(elapsed),
    // participants
    participantCount, submissionCount, leaderboard, isLoading, isSubmitting,
    // competition actions
    start, pause, resume, stop, reset, uploadDrawing, updateMaterial,
    // participant actions
    registerParticipant, getParticipant, submitCAD, deleteAllParticipants,
    refresh: loadAll,
  };
}