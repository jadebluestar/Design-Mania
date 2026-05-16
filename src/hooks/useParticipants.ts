import { useState, useEffect, useCallback } from 'react';
import { getSupabaseClient } from '../lib/supabase';
import { calculateScore } from '../lib/scoring';

export function useParticipants() {
  const supabase = getSupabaseClient();
  const [participantCount, setParticipantCount] = useState(0);
  const [submissionCount, setSubmissionCount] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadCounts = useCallback(async () => {
    try {
      // Get all participants
      const { data, error } = await supabase
        .from('participants')
        .select('has_submitted');
        
      if (error) {
        console.error('Count error:', error);
        return;
      }
      
      const rows = data ?? [];
      setParticipantCount(rows.length);
      setSubmissionCount(rows.filter((r: any) => r.has_submitted).length);
      console.log(`📊 Counts: ${rows.length} participants, ${rows.filter((r: any) => r.has_submitted).length} submissions`);
    } catch (err) {
      console.error('Load counts error:', err);
    }
  }, [supabase]);

  useEffect(() => {
    loadCounts();
    
    // Subscribe to changes
    const channel = supabase
      .channel('participants_channel')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'participants' },
        () => loadCounts()
      )
      .subscribe();
      
    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadCounts, supabase]);

  const registerParticipant = async (name: string, email: string, college: string) => {
    console.log('📝 Registering participant:', { name, email, college });
    
    try {
      // First check if already exists
      const { data: existing, error: checkError } = await supabase
        .from('participants')
        .select('*')
        .eq('email', email)
        .single();

      // If exists, return it
      if (existing) {
        console.log('✅ Participant already exists:', existing);
        return existing;
      }
      
      // If error is not "no rows found", throw it
      if (checkError && checkError.code !== 'PGRST116') {
        console.error('Check error:', checkError);
        throw checkError;
      }

      // Create new participant
      console.log('Creating new participant...');
      const { data, error: insertError } = await supabase
        .from('participants')
        .insert([{ 
          name, 
          email, 
          college, 
          has_submitted: false,
          created_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (insertError) {
        console.error('Insert error:', insertError);
        throw insertError;
      }
      
      console.log('✅ New participant created:', data);
      await loadCounts();
      return data;
      
    } catch (err: any) {
      console.error('❌ Registration error:', err);
      alert(`Registration failed: ${err.message}`);
      throw err;
    }
  };

  const getParticipant = async (email: string) => {
    console.log('🔍 Getting participant:', email);
    try {
      const { data, error } = await supabase
        .from('participants')
        .select('*')
        .eq('email', email)
        .single();
        
      if (error && error.code !== 'PGRST116') {
        console.error('Get error:', error);
      }
      return data;
    } catch (err) {
      console.error('Get participant error:', err);
      return null;
    }
  };

  const submitCAD = async (
    email: string,
    file: File,
    weight: number,
    referenceWeight: number,
    competitionStartTime: string
  ) => {
    setIsSubmitting(true);
    console.log('📤 Submitting CAD for:', email);
    
    try {
      const participant = await getParticipant(email);
      if (!participant) throw new Error('Not registered');
      if (participant.has_submitted) throw new Error('Already submitted');

      const scoreResult = calculateScore({
        submittedWeight: weight,
        referenceWeight,
        submissionTime: new Date(),
        competitionStartTime: new Date(competitionStartTime),
        maxTimeSeconds: 1800,
      });

      const ext = file.name.split('.').pop();
      const safeName = participant.name.replace(/[^a-zA-Z0-9]/g, '_');
      const fileName = `${participant.id}_${Date.now()}_${safeName}.${ext}`;

      const { error: uploadErr } = await supabase.storage
        .from('submissions')
        .upload(fileName, file);
      if (uploadErr) throw new Error(`Upload failed: ${uploadErr.message}`);

      const { data: urlData } = supabase.storage
        .from('submissions')
        .getPublicUrl(fileName);

      const { error: updateErr } = await supabase
        .from('participants')
        .update({
          submitted_weight: weight,
          file_url: urlData.publicUrl,
          score: scoreResult.totalScore,
          weight_score: scoreResult.weightScore,
          time_score: scoreResult.timeScore,
          time_taken: scoreResult.timeTakenSeconds,
          weight_delta: scoreResult.weightDelta,
          time_submitted: new Date().toISOString(),
          has_submitted: true,
        })
        .eq('id', participant.id);
      if (updateErr) throw new Error(`DB error: ${updateErr.message}`);

      await loadCounts();
      console.log('✅ Submission complete!');
      return { success: true, score: scoreResult.totalScore };
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    participantCount,
    submissionCount,
    isSubmitting,
    registerParticipant,
    getParticipant,
    submitCAD,
    refresh: loadCounts,
  };
}
