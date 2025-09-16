import fs from 'fs/promises';
import path from 'path';
import slugify from 'slugify';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';

// Define a interface para os dados do artigo
interface Artigo {
  id: string;
  titulo: string;
  autor: string;
  dataPublicacao: string;
  conteudo: string;
}

// Gera os parâmetros estáticos para todas as páginas de artigo
// Isso garante que o Next.js gere cada página de artigo em tempo de build (SSG)
export async function generateStaticParams() {
  // Busca os artigos do JSON
  const filePath = path.join(process.cwd(), 'data', 'artigos.json');
  const arquivoJson = await fs.readFile(filePath, 'utf8');
  const artigos = JSON.parse(arquivoJson) as Artigo[];

  // Retorna um array de objetos com o slug para cada artigo
  return artigos.map((artigo) => ({
    slug: slugify(artigo.titulo, { lower: true, strict: true }),
  }));
}

// Gera metadados dinâmicos para cada artigo
export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const { slug } = params;

  // Busca o artigo específico com base no slug
  const filePath = path.join(process.cwd(), 'data', 'artigos.json');
  const arquivoJson = await fs.readFile(filePath, 'utf8');
  const artigos = JSON.parse(arquivoJson) as Artigo[];
  
  const artigo = artigos.find(
    (a) => slugify(a.titulo, { lower: true, strict: true }) === slug
  );

  // Se o artigo não for encontrado, retorna metadados genéricos
  if (!artigo) {
    return {
      title: 'Artigo Não Encontrado',
      description: 'O artigo que você procura não existe.',
    };
  }

  // Retorna os metadados personalizados
  return {
    title: artigo.titulo,
    description: artigo.conteudo.substring(0, 150) + '...', // Usa a primeira parte do conteúdo como descrição
  };
}

// Componente da página do artigo
export default async function ArtigoPage({ params }: { params: { slug: string } }) {
  const { slug } = params;

  // Busca o artigo com base no slug
  const filePath = path.join(process.cwd(), 'data', 'artigos.json');
  const arquivoJson = await fs.readFile(filePath, 'utf8');
  const artigos = JSON.parse(arquivoJson) as Artigo[];
  
  const artigo = artigos.find(
    (a) => slugify(a.titulo, { lower: true, strict: true }) === slug
  );

  // Se o artigo não for encontrado, exibe a página 404
  if (!artigo) {
    notFound();
  }

  return (
    <div style={{ fontFamily: 'sans-serif', padding: '20px', maxWidth: '800px', margin: 'auto' }}>
      <h1>{artigo?.titulo}</h1>
      <p>
        <small>Por: {artigo?.autor} em {artigo?.dataPublicacao}</small>
      </p>
      <div style={{ marginTop: '20px', lineHeight: '1.6' }}>
        <p>{artigo?.conteudo}</p>
      </div>
      <br />
      <a href="/" style={{ textDecoration: 'none' }}>&larr; Voltar para a página inicial</a>
    </div>
  );
}