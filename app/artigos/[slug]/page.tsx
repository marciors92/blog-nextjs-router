import fs from 'fs/promises';
import path from 'path';
import slugify from 'slugify';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import Link from 'next/link';

// Define a interface para os dados do artigo
interface Artigo {
  id: string;
  titulo: string;
  autor: string;
  dataPublicacao: string;
  conteudo: string;
}

// Gera os parâmetros estáticos para todas as páginas de artigo
export async function generateStaticParams() {
  const filePath = path.join(process.cwd(), 'data', 'artigos.json');
  const arquivoJson = await fs.readFile(filePath, 'utf8');
  const artigos = JSON.parse(arquivoJson) as Artigo[];

  return artigos.map((artigo) => ({
    slug: slugify(artigo.titulo, { lower: true, strict: true }),
  }));
}

// Gera metadados dinâmicos para cada artigo
export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const { slug } = params;

  const filePath = path.join(process.cwd(), 'data', 'artigos.json');
  const arquivoJson = await fs.readFile(filePath, 'utf8');
  const artigos = JSON.parse(arquivoJson) as Artigo[];
  
  const artigo = artigos.find(
    (a) => slugify(a.titulo, { lower: true, strict: true }) === slug
  );

  if (!artigo) {
    return {
      title: 'Artigo Não Encontrado',
      description: 'O artigo que você procura não existe.',
    };
  }

  return {
    title: artigo.titulo,
    description: artigo.conteudo.substring(0, 150) + '...',
  };
}

// Componente da página do artigo
export default async function ArtigoPage({ params }: { params: { slug: string } }) {
  const { slug } = params;

  const filePath = path.join(process.cwd(), 'data', 'artigos.json');
  const arquivoJson = await fs.readFile(filePath, 'utf8');
  const artigos = JSON.parse(arquivoJson) as Artigo[];
  
  const artigo = artigos.find(
    (a) => slugify(a.titulo, { lower: true, strict: true }) === slug
  );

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
      <Link href="/" style={{ textDecoration: 'none' }}>
        &larr; Voltar para a página inicial
      </Link>
    </div>
  );
}