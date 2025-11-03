
import React from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ProductList } from './components/ProductList';
import { TestimonialCarousel } from './components/TestimonialCarousel';
import { ArticleCarousel } from './components/ArticleCarousel';
import { VideoSection } from './components/VideoSection';
import { Footer } from './components/Footer';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';

function App(): React.ReactNode {
  return (
    <div className="bg-gray-900 text-white min-h-screen font-sans">
      <Header />
      <main>
        <Hero />
        <ProductList />
        <TestimonialCarousel />
        <ArticleCarousel />
        <VideoSection />
      </main>
      <Footer />
      <FloatingWhatsApp />
    </div>
  );
}

export default App;