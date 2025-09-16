import fs from 'fs/promises';
import Link from 'next/link';
import path from 'path';
import slugify from 'slugify';

// Habilita o cache de build para o Server Component
// force-static é usado para garantir que a página seja gerada estaticamente durante o build
export const dynamic = 'force-static';

// Define a interface para os dados do artigo
interface Artigo {
  id: string;
  titulo: string;
  autor: string;
  dataPublicacao: string;
  conteudo: string;
}

// Função para buscar todos os artigos do JSON local
async function buscarArtigos() {
  // Constrói o caminho absoluto para o arquivo JSON
  const filePath = path.join(process.cwd(), 'data', 'artigos.json');
  // Lê o conteúdo do arquivo
  const arquivoJson = await fs.readFile(filePath, 'utf8');
  // Faz o parse do conteúdo JSON
  return JSON.parse(arquivoJson) as Artigo[];
}

export default async function HomePage() {
  const artigos = await buscarArtigos();

  return (
    <div style={{ fontFamily: 'sans-serif', padding: '20px' }}>
      <h1>Bem-vindo ao Blog Next.js</h1>
      <p>Artigos mais recentes:</p>
      <ul>
        {artigos.map((artigo) => {
          // Cria um slug URL-friendly a partir do título do artigo
          const slug = slugify(artigo.titulo, { lower: true, strict: true });
          return (
            <li key={artigo.id}>
              <Link href={`/artigos/${slug}`}>
                <h3>{artigo.titulo}</h3>
              </Link>
              <p>Por: {artigo.autor} em {artigo.dataPublicacao}</p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}