#!/usr/bin/env node

/**
 * Script para converter a imagem da logo para Base64
 * e gerar o código HTML para inserir no index.html
 * 
 * Uso: node converter-logo.js /caminho/para/1000168971.png
 */

const fs = require('fs');
const path = require('path');

// Verificar se arquivo foi fornecido
if (process.argv.length < 3) {
    console.log('❌ Uso: node converter-logo.js <caminho-da-imagem>');
    console.log('Exemplo: node converter-logo.js 1000168971.png');
    process.exit(1);
}

const imagePath = process.argv[2];

// Verificar se arquivo existe
if (!fs.existsSync(imagePath)) {
    console.log(`❌ Arquivo não encontrado: ${imagePath}`);
    process.exit(1);
}

try {
    // Ler arquivo
    const imageBuffer = fs.readFileSync(imagePath);
    const base64 = imageBuffer.toString('base64');
    
    // Detectar tipo de imagem
    const extension = path.extname(imagePath).toLowerCase();
    let mimeType = 'image/png';
    
    if (extension === '.jpg' || extension === '.jpeg') {
        mimeType = 'image/jpeg';
    } else if (extension === '.gif') {
        mimeType = 'image/gif';
    } else if (extension === '.webp') {
        mimeType = 'image/webp';
    }
    
    // Gerar HTML
    const htmlCode = `<img src="data:${mimeType};base64,${base64}" alt="G.E.I.A Logo" class="logo" id="logo-placeholder">`;
    
    // Gerar código completo para config.js
    const jsCode = `// Logo em Base64
const LOGO_BASE64 = 'data:${mimeType};base64,${base64}';

// No index.html, substituir:
// <img src="data:image/png;base64,iVBORw0KGgo..." ... />
// Por:
// <img src="${htmlCode.match(/src="([^"]+)"/)[1]}" alt="G.E.I.A Logo" class="logo">`;
    
    // Salvar em arquivo
    const outputPath = 'logo-config.js';
    fs.writeFileSync(outputPath, jsCode);
    
    console.log('✅ Conversão concluída!\n');
    console.log(`📊 Tamanho original: ${(imageBuffer.length / 1024).toFixed(2)} KB`);
    console.log(`📊 Tamanho em Base64: ${(base64.length / 1024).toFixed(2)} KB`);
    console.log(`📁 Arquivo salvo: ${outputPath}\n`);
    
    console.log('🔧 PASSOS PARA INSERIR NO HTML:\n');
    console.log('1. Abra index.html');
    console.log('2. Localize a linha com: <img src="data:image/png;base64,iVBORw0K....');
    console.log('3. Substitua todo o atributo src pelo seguinte:\n');
    console.log(`   src="${htmlCode.match(/src="([^"]+)"/)[1]}"\n`);
    console.log('4. Salve e recarregue a página no navegador\n');
    
    console.log('✨ A logo agora será exibida no canto superior esquerdo!\n');
    
} catch (error) {
    console.log(`❌ Erro ao processar: ${error.message}`);
    process.exit(1);
}
