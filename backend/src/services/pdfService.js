const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

function resolverCaminhoLogo(logotipoPrefeitura) {
  const candidatos = [];

  if (logotipoPrefeitura) {
    const caminhoLimpo = logotipoPrefeitura.replace(/\\/g, '/');
    if (path.isAbsolute(caminhoLimpo)) {
      candidatos.push(caminhoLimpo);
    } else {
      candidatos.push(path.resolve(process.cwd(), caminhoLimpo));
      candidatos.push(path.resolve(__dirname, '../../', caminhoLimpo));
    }
  }

  candidatos.push(path.join(__dirname, '../assets/brasao.png'));

  for (const caminho of candidatos) {
    if (fs.existsSync(caminho)) {
      const ext = path.extname(caminho).toLowerCase();
      if (['.png', '.jpg', '.jpeg'].includes(ext)) {
        return caminho;
      }
    }
  }

  return null;
}

function limparTextoParaPdf(texto) {
  if (!texto) return '';

  return texto
    .replace(/\r\n/g, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|h[1-6])>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&ordm;/gi, 'º')
    .replace(/&ordf;/gi, 'ª')
    .replace(/&deg;/gi, '°')
    .replace(/\u00A0/g, ' ')
    .replace(/\t/g, '        ');
}

function desenharBlocoAssinatura(doc, linhasAssinatura, xColuna, larguraColuna, yInicial) {
  const larguraLinha = Math.min(220, larguraColuna - 10);
  const xLinha = xColuna + (larguraColuna - larguraLinha) / 2;

  doc.moveTo(xLinha, yInicial)
     .lineTo(xLinha + larguraLinha, yInicial)
     .strokeColor('#000000')
     .lineWidth(0.6)
     .stroke();

  let yAtual = yInicial + 6;
  linhasAssinatura.forEach((linha, idx) => {
    doc.font(idx === 0 ? 'Helvetica-Bold' : 'Helvetica')
       .fontSize(10)
       .fillColor('#000000')
       .text(linha, xColuna, yAtual, {
         width: larguraColuna,
         align: 'center',
         lineGap: 2
       });
    yAtual = doc.y + 1;
  });

  return yAtual;
}

const pdfService = {
  gerarBufferCertidao: (dadosPdf) => {
    return new Promise((resolve, reject) => {
      try {
        const {
          prefeitura,
          textoRenderizado,
          observacao,
          codigoAutenticidade,
          dataEmissao
        } = dadosPdf;

        const doc = new PDFDocument({
          size: 'A4',
          margins: { top: 50, bottom: 50, left: 65, right: 65 }
        });

        const buffers = [];
        doc.on('data', buffers.push.bind(buffers));
        doc.on('end', () => {
          const pdfData = Buffer.concat(buffers);
          resolve(pdfData);
        });

        const margemEsquerda = 65;
        const margemDireita = 65;
        const larguraUtil = doc.page.width - margemEsquerda - margemDireita;
        const topoCabecalho = 42;
        const tamanhoLogo = 62;
        const caminhoLogo = resolverCaminhoLogo(prefeitura?.logotipo);

        let logoDesenhada = false;
        if (caminhoLogo) {
          try {
            doc.image(caminhoLogo, margemEsquerda, topoCabecalho, {
              fit: [tamanhoLogo, tamanhoLogo],
              align: 'center',
              valign: 'center'
            });
            logoDesenhada = true;
          } catch (errImg) {
            console.error('Aviso: não foi possível renderizar o logotipo no PDF:', errImg.message);
          }
        }

        const xTexto = logoDesenhada ? margemEsquerda + tamanhoLogo + 16 : margemEsquerda;
        const larguraTexto = doc.page.width - margemDireita - xTexto;
        const alinhamentoCabecalho = logoDesenhada ? 'left' : 'center';

        doc.y = topoCabecalho + 2;
        doc.font('Helvetica-Bold').fontSize(12).fillColor('#000000')
           .text('ESTADO DO RIO GRANDE DO SUL', xTexto, doc.y, { width: larguraTexto, align: alinhamentoCabecalho });

        doc.fontSize(13.5)
           .text((prefeitura?.nome || 'PREFEITURA MUNICIPAL DE BARÃO').toUpperCase(), xTexto, doc.y + 2, { width: larguraTexto, align: alinhamentoCabecalho });

        doc.font('Helvetica').fontSize(9);
        const infoContato = [
          prefeitura?.cnpj ? `CNPJ: ${prefeitura.cnpj}` : null,
          prefeitura?.telefone ? `Tel: ${prefeitura.telefone}` : null
        ].filter(Boolean).join('   |   ');

        if (infoContato) {
          doc.text(infoContato, xTexto, doc.y + 3, { width: larguraTexto, align: alinhamentoCabecalho });
        }

        if (prefeitura?.endereco) {
          doc.text(prefeitura.endereco, xTexto, doc.y + 2, { width: larguraTexto, align: alinhamentoCabecalho });
        }

        const baseCabecalho = Math.max(doc.y, logoDesenhada ? topoCabecalho + tamanhoLogo : doc.y) + 14;
        doc.x = margemEsquerda;
        doc.y = baseCabecalho;

        doc.moveTo(margemEsquerda, doc.y)
           .lineTo(doc.page.width - margemDireita, doc.y)
           .strokeColor('#333333')
           .lineWidth(1)
           .stroke();

        doc.y += 28;

        if (!codigoAutenticidade) {
          doc.save();
          doc.font('Helvetica-Bold').fontSize(10.5).fillColor('#D9534F')
             .text('DOCUMENTO DE PRÉVIA PARA CONFERÊNCIA - SEM VALOR LEGAL', margemEsquerda, doc.y, {
               width: larguraUtil,
               align: 'center'
             });
          doc.restore();
          doc.y += 20;
        }

        const textoLimpo = limparTextoParaPdf(textoRenderizado);
        const linhas = textoLimpo.split('\n');

        const linhaTitulo = (linhas[0] || '').trim();
        const linhaNumero = (linhas[1] || '').trim();

        doc.font('Helvetica-Bold').fontSize(14).fillColor('#000000')
           .text(linhaTitulo, margemEsquerda, doc.y, { width: larguraUtil, align: 'center' });

        if (linhaNumero) {
          doc.y += 4;
          doc.font('Helvetica-Bold').fontSize(12)
             .text(linhaNumero, margemEsquerda, doc.y, { width: larguraUtil, align: 'center' });
        }

        doc.y += 26;

        const restoTexto = linhas.slice(2).join('\n').trim();
        const blocos = restoTexto.split(/\n{3,}/);

        const blocoCorpoEData = blocos[0] || '';
        const paragrafosCorpo = blocoCorpoEData.split('\n').map(l => l.trim()).filter(Boolean);

        doc.font('Helvetica').fontSize(11.5).fillColor('#000000');

        paragrafosCorpo.forEach((paragrafo, index) => {
          const ehUltimoParagrafo = index === paragrafosCorpo.length - 1;
          const pareceDataLocal = /,\s*\d{1,2}\s+de\s+[a-zç]+\s+de\s+\d{4}\.?$/i.test(paragrafo)
            || (paragrafo.includes('/RS') && paragrafo.endsWith('.'));

          if (ehUltimoParagrafo && pareceDataLocal) {
            doc.y += 16;
            doc.text(paragrafo, margemEsquerda, doc.y, { width: larguraUtil, align: 'right' });
          } else {
            doc.text(paragrafo, margemEsquerda, doc.y, {
              width: larguraUtil,
              align: 'justify',
              lineGap: 5,
              paragraphGap: 14
            });
          }
        });

        if (observacao && observacao.trim() !== '') {
          doc.y += 16;
          doc.font('Helvetica-Bold').fontSize(10.5)
             .text('Observações Adicionais: ', margemEsquerda, doc.y, {
               width: larguraUtil,
               align: 'justify',
               lineGap: 4,
               continued: true
             });
          doc.font('Helvetica')
             .text(observacao.trim(), {
               width: larguraUtil,
               align: 'justify',
               lineGap: 4
             });
        }

        const rodapeY = doc.page.height - 95;
        const blocosAssinatura = blocos
          .slice(1)
          .map(b => b.split('\n').map(l => l.trim()).filter(Boolean))
          .filter(linhasBloco => linhasBloco.length > 0);

        if (blocosAssinatura.length > 0) {
          const alturaEstimadaBloco = 65;
          let yAssinatura = doc.y + 60;

          if (blocosAssinatura.length === 2) {
            if (yAssinatura + alturaEstimadaBloco > rodapeY - 18) {
              if (doc.y + 28 + alturaEstimadaBloco <= rodapeY - 18) {
                yAssinatura = doc.y + 28;
              } else {
                doc.addPage();
                yAssinatura = 80;
              }
            }

            const espacoEntreColunas = 32;
            const larguraColuna = (larguraUtil - espacoEntreColunas) / 2;

            const yFimEsq = desenharBlocoAssinatura(doc, blocosAssinatura[0], margemEsquerda, larguraColuna, yAssinatura);
            const yFimDir = desenharBlocoAssinatura(doc, blocosAssinatura[1], margemEsquerda + larguraColuna + espacoEntreColunas, larguraColuna, yAssinatura);
            doc.y = Math.max(yFimEsq, yFimDir);
          } else {
            blocosAssinatura.forEach((linhasAssinatura, idx) => {
              let yBloco = idx === 0 ? yAssinatura : doc.y + 45;
              if (yBloco + alturaEstimadaBloco > rodapeY - 18) {
                doc.addPage();
                yBloco = 80;
              }
              doc.y = desenharBlocoAssinatura(doc, linhasAssinatura, margemEsquerda, larguraUtil, yBloco);
            });
          }
        }

        doc.rect(margemEsquerda, rodapeY, larguraUtil, 42).fillAndStroke('#F8F9FA', '#CCCCCC');

        doc.fillColor('#333333').font('Helvetica').fontSize(8.5);
        if (codigoAutenticidade) {
          const dataFormatada = new Date(dataEmissao || new Date()).toLocaleString('pt-BR');
          doc.text(
            `Documento emitido digitalmente pelo Sistema Municipal de Certidões em ${dataFormatada}.`,
            75, rodapeY + 8,
            { align: 'center', width: doc.page.width - 150 }
          );
          doc.font('Helvetica-Bold').fontSize(9.5).text(
            `Código de Autenticidade: ${codigoAutenticidade}`,
            75, rodapeY + 23,
            { align: 'center', width: doc.page.width - 150 }
          );
        } else {
          doc.font('Helvetica-Bold').fillColor('#D9534F').text(
            'PRÉVIA DE DOCUMENTO - A autenticidade será gerada somente após a emissão definitiva.',
            75, rodapeY + 15,
            { align: 'center', width: doc.page.width - 150 }
          );
        }

        doc.end();
      } catch (erro) {
        reject(erro);
      }
    });
  }
};

module.exports = pdfService;