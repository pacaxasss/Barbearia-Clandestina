/* ============================================================================
   CONFIGURAÇÃO DE PRODUÇÃO & SINCRONIZAÇÃO NA CLOUD (BARBEARIA CLANDESTINA)
   ----------------------------------------------------------------------------
   Para ativar a sincronização automática em tempo real entre o Dashboard e
   todos os dispositivos dos clientes (sem precisar exportar/recarregar JSON):
   1. Cria um projeto gratuito em https://supabase.com
   2. Corre no SQL Editor:
      CREATE TABLE IF NOT EXISTS clandestina_state (
        id TEXT PRIMARY KEY,
        data JSONB NOT NULL,
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
      ALTER TABLE clandestina_state ENABLE ROW LEVEL SECURITY;
      CREATE POLICY "Leitura pública" ON clandestina_state FOR SELECT USING (true);
      CREATE POLICY "Atualização admin" ON clandestina_state FOR ALL USING (true) WITH CHECK (true);
   3. Preenche abaixo o URL e a chave 'anon' do projeto (ou configura direto
      pelo botão "Sincronização Cloud" no Dashboard).
   ============================================================================ */
window.CLANDESTINA_CLOUD = {
  supabaseUrl: '',
  supabaseAnonKey: '',
  tableName: 'clandestina_state',
  rowId: 'production'
};
