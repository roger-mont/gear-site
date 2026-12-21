/* Ligação com o Supabase (veja docs/supabase.md).
   A chave abaixo é a chave PÚBLICA (anon): pode ficar no código do site.
   Quem protege a escrita são as regras do banco (supabase.sql).
   NUNCA coloque aqui a chave service_role / secret.
   Deixe os dois campos vazios para usar só o js/dados.js (modo sem nuvem). */
window.GEAR_NUVEM = {
  url: 'https://fvwvzulobvqirluanrii.supabase.co',
  chave: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ2d3Z6dWxvYnZxaXJsdWFucmlpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc4NTAxNzcsImV4cCI6MjExMzQyNjE3N30.MVo-ZX8cQQrbq89iRgXfXNwyl_Z-w4IKGkTqTfwI1MU'
};
