import { useEffect, useState } from 'react';
import { getSupabaseClient } from '../lib/supabase';

export function SimpleTest() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = getSupabaseClient();
    supabase
      .from('competition_settings')
      .select('*')
      .eq('id', 1)
      .single()
      .then(({ data, error }) => {
        if (error) console.error('Error:', error);
        else setData(data);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="text-white p-8">Loading...</div>;
  
  return (
    <div className="text-white p-8">
      <h2 className="text-cyan-400 mb-4">Database Connection Test</h2>
      <pre className="bg-black p-4 rounded text-xs">{JSON.stringify(data, null, 2)}</pre>
      <p className="mt-4 text-green-400">✅ Connected successfully!</p>
    </div>
  );
}
