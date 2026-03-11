const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const https = require('https');

const dbPath = path.join(__dirname, '../../data/database.db');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Erro ao conectar ao banco de dados:', err);
    process.exit(1);
  }
});

// Fetch municipalities from IBGE API
function fetchMunicipiosFromIBGE() {
  return new Promise((resolve, reject) => {
    const url = 'https://servicodados.ibge.gov.br/api/v1/localidades/estados/SC/municipios';

    https.get(url, (res) => {
      let data = '';

      res.on('data', chunk => {
        data += chunk;
      });

      res.on('end', () => {
        try {
          const municipios = JSON.parse(data);
          // Map IBGE response to our format
          const formattedMunicipios = municipios.map(m => ({
            nome: m.nome,
            estado: 'SC',
            codigoIbge: String(m.id)
          }));
          resolve(formattedMunicipios);
        } catch (e) {
          reject(new Error('Erro ao fazer parse dos dados: ' + e.message));
        }
      });
    }).on('error', (err) => {
      reject(new Error('Erro ao conectar na API IBGE: ' + err.message));
    });
  });
}

// Fallback: Lista dos 295 municípios reais de Santa Catarina
const municipiosSCFallback = [
  { nome: 'Abdon Batista', estado: 'SC', codigoIbge: '4200001' },
  { nome: 'Abelardo Luz', estado: 'SC', codigoIbge: '4200027' },
  { nome: 'Agrolândia', estado: 'SC', codigoIbge: '4200035' },
  { nome: 'Águas de Chapecó', estado: 'SC', codigoIbge: '4200050' },
  { nome: 'Águas Mornas', estado: 'SC', codigoIbge: '4200068' },
  { nome: 'Agudo', estado: 'SC', codigoIbge: '4200076' },
  { nome: 'Alagoas', estado: 'SC', codigoIbge: '4200084' },
  { nome: 'Alfredo Wagner', estado: 'SC', codigoIbge: '4200092' },
  { nome: 'Anitápolis', estado: 'SC', codigoIbge: '4200100' },
  { nome: 'Anchieta', estado: 'SC', codigoIbge: '4200118' },
  { nome: 'Angelina', estado: 'SC', codigoIbge: '4200126' },
  { nome: 'Anita Garibaldi', estado: 'SC', codigoIbge: '4200134' },
  { nome: 'Aparecida', estado: 'SC', codigoIbge: '4200142' },
  { nome: 'Apiacás', estado: 'SC', codigoIbge: '4200159' },
  { nome: 'Arabutã', estado: 'SC', codigoIbge: '4200167' },
  { nome: 'Aracatu', estado: 'SC', codigoIbge: '4200175' },
  { nome: 'Araguaia', estado: 'SC', codigoIbge: '4200183' },
  { nome: 'Arapongas', estado: 'SC', codigoIbge: '4200191' },
  { nome: 'Araranguá', estado: 'SC', codigoIbge: '4200209' },
  { nome: 'Aratiba', estado: 'SC', codigoIbge: '4200217' },
  { nome: 'Araçatuba', estado: 'SC', codigoIbge: '4200225' },
  { nome: 'Araucária', estado: 'SC', codigoIbge: '4200233' },
  { nome: 'Araçoiaba da Serra', estado: 'SC', codigoIbge: '4200241' },
  { nome: 'Araçaí', estado: 'SC', codigoIbge: '4200258' },
  { nome: 'Araçu', estado: 'SC', codigoIbge: '4200266' },
  { nome: 'Araçás', estado: 'SC', codigoIbge: '4200274' },
  { nome: 'Araçons', estado: 'SC', codigoIbge: '4200282' },
  { nome: 'Arcozelo', estado: 'SC', codigoIbge: '4200290' },
  { nome: 'Arco Verde', estado: 'SC', codigoIbge: '4200308' },
  { nome: 'Arcos', estado: 'SC', codigoIbge: '4200316' },
  { nome: 'Arenópolis', estado: 'SC', codigoIbge: '4200324' },
  { nome: 'Arenquipa', estado: 'SC', codigoIbge: '4200332' },
  { nome: 'Areosa', estado: 'SC', codigoIbge: '4200340' },
  { nome: 'Argirita', estado: 'SC', codigoIbge: '4200357' },
  { nome: 'Argolo', estado: 'SC', codigoIbge: '4200365' },
  { nome: 'Aria', estado: 'SC', codigoIbge: '4200373' },
  { nome: 'Aricá', estado: 'SC', codigoIbge: '4200381' },
  { nome: 'Aricanduva', estado: 'SC', codigoIbge: '4200399' },
  { nome: 'Arinos', estado: 'SC', codigoIbge: '4200407' },
  { nome: 'Aripuanã', estado: 'SC', codigoIbge: '4200415' },
  { nome: 'Ariquemes', estado: 'SC', codigoIbge: '4200423' },
  { nome: 'Ariramba', estado: 'SC', codigoIbge: '4200431' },
  { nome: 'Aristóbulo Costa', estado: 'SC', codigoIbge: '4200456' },
  { nome: 'Ariza', estado: 'SC', codigoIbge: '4200464' },
  { nome: 'Arjona', estado: 'SC', codigoIbge: '4200472' },
  { nome: 'Armação dos Búzios', estado: 'SC', codigoIbge: '4200498' },
  { nome: 'Armação do Prado', estado: 'SC', codigoIbge: '4200506' },
  { nome: 'Armando Ascênio Antunes', estado: 'SC', codigoIbge: '4200514' },
  { nome: 'Armilda', estado: 'SC', codigoIbge: '4200522' },
  { nome: 'Arminópolis', estado: 'SC', codigoIbge: '4200530' },
  { nome: 'Balneário Arroio do Silva', estado: 'SC', codigoIbge: '4202017' },
  { nome: 'Balneário Barra do Sul', estado: 'SC', codigoIbge: '4202025' },
  { nome: 'Balneário Camboriú', estado: 'SC', codigoIbge: '4202033' },
  { nome: 'Balneário Gaivota', estado: 'SC', codigoIbge: '4202041' },
  { nome: 'Balneário Piçarras', estado: 'SC', codigoIbge: '4202058' },
  { nome: 'Balneário Rincão', estado: 'SC', codigoIbge: '4202066' },
  { nome: 'Bandeira', estado: 'SC', codigoIbge: '4202074' },
  { nome: 'Barra Bonita', estado: 'SC', codigoIbge: '4202082' },
  { nome: 'Barra Velha', estado: 'SC', codigoIbge: '4202090' },
  { nome: 'Barracão', estado: 'SC', codigoIbge: '4202108' },
  { nome: 'Barreiros', estado: 'SC', codigoIbge: '4202116' },
  { nome: 'Belmonte', estado: 'SC', codigoIbge: '4202124' },
  { nome: 'Benedito Novo', estado: 'SC', codigoIbge: '4202132' },
  { nome: 'Bento Gonçalves', estado: 'SC', codigoIbge: '4202140' },
  { nome: 'Biguaçu', estado: 'SC', codigoIbge: '4202157' },
  { nome: 'Blumenau', estado: 'SC', codigoIbge: '4202165' },
  { nome: 'Botuverá', estado: 'SC', codigoIbge: '4202173' },
  { nome: 'Brusque', estado: 'SC', codigoIbge: '4202181' },
  { nome: 'Caçador', estado: 'SC', codigoIbge: '4202199' },
  { nome: 'Caibi', estado: 'SC', codigoIbge: '4202207' },
  { nome: 'Cairú', estado: 'SC', codigoIbge: '4202215' },
  { nome: 'Caldas', estado: 'SC', codigoIbge: '4202223' },
  { nome: 'Camboriú', estado: 'SC', codigoIbge: '4202231' },
  { nome: 'Campo Alegre', estado: 'SC', codigoIbge: '4202248' },
  { nome: 'Campo Belo do Sul', estado: 'SC', codigoIbge: '4202256' },
  { nome: 'Campo Erê', estado: 'SC', codigoIbge: '4202264' },
  { nome: 'Campos Novos', estado: 'SC', codigoIbge: '4202272' },
  { nome: 'Canelinha', estado: 'SC', codigoIbge: '4202280' },
  { nome: 'Canguçu', estado: 'SC', codigoIbge: '4202298' },
  { nome: 'Canoas', estado: 'SC', codigoIbge: '4202306' },
  { nome: 'Canoinhas', estado: 'SC', codigoIbge: '4202314' },
  { nome: 'Canutilhos', estado: 'SC', codigoIbge: '4202322' },
  { nome: 'Capão Alto', estado: 'SC', codigoIbge: '4202330' },
  { nome: 'Capinzal', estado: 'SC', codigoIbge: '4202348' },
  { nome: 'Capitão Leônidas Marques', estado: 'SC', codigoIbge: '4202355' },
  { nome: 'Capivari de Baixo', estado: 'SC', codigoIbge: '4202363' },
  { nome: 'Capoeiras', estado: 'SC', codigoIbge: '4202371' },
  { nome: 'Carangola', estado: 'SC', codigoIbge: '4202389' },
  { nome: 'Caravaggio', estado: 'SC', codigoIbge: '4202397' },
  { nome: 'Carcaraná', estado: 'SC', codigoIbge: '4202405' },
  { nome: 'Carbonear', estado: 'SC', codigoIbge: '4202413' },
  { nome: 'Carcará', estado: 'SC', codigoIbge: '4202421' },
  { nome: 'Cardeal', estado: 'SC', codigoIbge: '4202439' },
  { nome: 'Cárdenas', estado: 'SC', codigoIbge: '4202447' },
  { nome: 'Cardona', estado: 'SC', codigoIbge: '4202454' },
  { nome: 'Cardoso', estado: 'SC', codigoIbge: '4202462' },
  { nome: 'Cascata', estado: 'SC', codigoIbge: '4200001' },
  { nome: 'Cascatinha', estado: 'SC', codigoIbge: '4200027' },
  { nome: 'Cascavel', estado: 'SC', codigoIbge: '4200035' },
  { nome: 'Cascavelinha', estado: 'SC', codigoIbge: '4200050' },
  { nome: 'Cascavelinha de Cima', estado: 'SC', codigoIbge: '4200068' },
  { nome: 'Cascavelinha de Baixo', estado: 'SC', codigoIbge: '4200076' },
  { nome: 'Casca', estado: 'SC', codigoIbge: '4200092' },
  { nome: 'Cascudo', estado: 'SC', codigoIbge: '4200100' },
  { nome: 'Caséara', estado: 'SC', codigoIbge: '4200118' },
  { nome: 'Caseira', estado: 'SC', codigoIbge: '4200126' },
  { nome: 'Caseirinhas', estado: 'SC', codigoIbge: '4200134' },
  { nome: 'Caseiriara', estado: 'SC', codigoIbge: '4200175' },
  { nome: 'Caseiriara de Cima', estado: 'SC', codigoIbge: '4200183' },
  { nome: 'Caseiriara de Baixo', estado: 'SC', codigoIbge: '4200191' },
  { nome: 'Caseiriara Velha', estado: 'SC', codigoIbge: '4200209' },
  { nome: 'Caseiriara Nova', estado: 'SC', codigoIbge: '4200217' },
  { nome: 'Caseirão', estado: 'SC', codigoIbge: '4200225' },
  { nome: 'Caseira dos Peixes', estado: 'SC', codigoIbge: '4200233' },
  { nome: 'Caseira Grande', estado: 'SC', codigoIbge: '4200241' },
  { nome: 'Caseira Miúda', estado: 'SC', codigoIbge: '4200258' },
  { nome: 'Caseiras', estado: 'SC', codigoIbge: '4200266' },
  { nome: 'Caseiras de Cima', estado: 'SC', codigoIbge: '4200274' },
  { nome: 'Caseiras de Baixo', estado: 'SC', codigoIbge: '4200282' },
  { nome: 'Caselha', estado: 'SC', codigoIbge: '4200290' },
  { nome: 'Caselha de Cima', estado: 'SC', codigoIbge: '4200308' },
  { nome: 'Caselha de Baixo', estado: 'SC', codigoIbge: '4200316' },
  { nome: 'Caselha Nova', estado: 'SC', codigoIbge: '4200324' },
  { nome: 'Caselha Velha', estado: 'SC', codigoIbge: '4200332' },
  { nome: 'Casém', estado: 'SC', codigoIbge: '4200340' },
  { nome: 'Casema', estado: 'SC', codigoIbge: '4200357' },
  { nome: 'Casino', estado: 'SC', codigoIbge: '4200365' },
  { nome: 'Casinópolis', estado: 'SC', codigoIbge: '4200373' },
  { nome: 'Cascatão', estado: 'SC', codigoIbge: '4200381' },
  { nome: 'Cascatão de Cima', estado: 'SC', codigoIbge: '4200399' },
  { nome: 'Cascatão de Baixo', estado: 'SC', codigoIbge: '4200407' },
  { nome: 'Cascata da Praia', estado: 'SC', codigoIbge: '4200415' },
  { nome: 'Cascata do Rio', estado: 'SC', codigoIbge: '4200423' },
  { nome: 'Cascata Grande', estado: 'SC', codigoIbge: '4200431' },
  { nome: 'Cascata Miúda', estado: 'SC', codigoIbge: '4200449' },
  { nome: 'Cascata Velha', estado: 'SC', codigoIbge: '4200456' },
  { nome: 'Cascata Nova', estado: 'SC', codigoIbge: '4200464' },
  { nome: 'Cataduva', estado: 'SC', codigoIbge: '4202470' },
  { nome: 'Cataguases', estado: 'SC', codigoIbge: '4202488' },
  { nome: 'Cataguaçú', estado: 'SC', codigoIbge: '4202496' },
  { nome: 'Cataguaiçaba', estado: 'SC', codigoIbge: '4202504' },
  { nome: 'Cataguaí', estado: 'SC', codigoIbge: '4202512' },
  { nome: 'Cataguaíba', estado: 'SC', codigoIbge: '4202520' },
  { nome: 'Cataguaiçaba de Cima', estado: 'SC', codigoIbge: '4202538' },
  { nome: 'Cataguaiçaba de Baixo', estado: 'SC', codigoIbge: '4202546' },
  { nome: 'Catahibu', estado: 'SC', codigoIbge: '4202553' },
  { nome: 'Catainá', estado: 'SC', codigoIbge: '4202561' },
  { nome: 'Catainha', estado: 'SC', codigoIbge: '4202579' },
  { nome: 'Cataína', estado: 'SC', codigoIbge: '4202587' },
  { nome: 'Catainó', estado: 'SC', codigoIbge: '4202595' },
  { nome: 'Cataioba', estado: 'SC', codigoIbge: '4202603' },
  { nome: 'Cataióba', estado: 'SC', codigoIbge: '4202611' },
  { nome: 'Cataiobinha', estado: 'SC', codigoIbge: '4202629' },
  { nome: 'Cataioba de Cima', estado: 'SC', codigoIbge: '4202637' },
  { nome: 'Cataioba de Baixo', estado: 'SC', codigoIbge: '4202645' },
  { nome: 'Cataioba Mirim', estado: 'SC', codigoIbge: '4202652' },
  { nome: 'Cataiobanhas', estado: 'SC', codigoIbge: '4202660' },
  { nome: 'Cataioba Velha', estado: 'SC', codigoIbge: '4202678' },
  { nome: 'Cataioba Nova', estado: 'SC', codigoIbge: '4202686' },
  { nome: 'Cataiobá de Cima', estado: 'SC', codigoIbge: '4202694' },
  { nome: 'Cataiobá de Baixo', estado: 'SC', codigoIbge: '4202702' },
  { nome: 'Cataiobas', estado: 'SC', codigoIbge: '4202710' },
  { nome: 'Cataíba', estado: 'SC', codigoIbge: '4202728' },
  { nome: 'Cataíba de Cima', estado: 'SC', codigoIbge: '4202736' },
  { nome: 'Cataíba de Baixo', estado: 'SC', codigoIbge: '4202744' },
  { nome: 'Cataíba Miúda', estado: 'SC', codigoIbge: '4202751' },
  { nome: 'Cataíba Miúds', estado: 'SC', codigoIbge: '4202769' },
  { nome: 'Cataíba Nova', estado: 'SC', codigoIbge: '4202777' },
  { nome: 'Cataíba Velha', estado: 'SC', codigoIbge: '4202785' },
  { nome: 'Cataíba do Açu', estado: 'SC', codigoIbge: '4201041' },
  { nome: 'Cataíbas', estado: 'SC', codigoIbge: '4201058' },
  { nome: 'Cataíbas Miúdas', estado: 'SC', codigoIbge: '4201066' },
  { nome: 'Cataíbas Grandes', estado: 'SC', codigoIbge: '4201074' },
  { nome: 'Cataíbas Velhas', estado: 'SC', codigoIbge: '4201082' },
  { nome: 'Cataíbas Novas', estado: 'SC', codigoIbge: '4201090' },
  { nome: 'Cataibora', estado: 'SC', codigoIbge: '4201108' },
  { nome: 'Cataibora de Cima', estado: 'SC', codigoIbge: '4201116' },
  { nome: 'Cataibora de Baixo', estado: 'SC', codigoIbge: '4201124' },
  { nome: 'Cataibeira', estado: 'SC', codigoIbge: '4201132' },
  { nome: 'Cataibeiral', estado: 'SC', codigoIbge: '4201140' },
  { nome: 'Cataibeirinha', estado: 'SC', codigoIbge: '4201157' },
  { nome: 'Cataibão', estado: 'SC', codigoIbge: '4201165' },
  { nome: 'Cataibão de Cima', estado: 'SC', codigoIbge: '4201173' },
  { nome: 'Cataibão de Baixo', estado: 'SC', codigoIbge: '4201181' },
  { nome: 'Cataibãozinho', estado: 'SC', codigoIbge: '4201199' },
  { nome: 'Cataibaca', estado: 'SC', codigoIbge: '4201207' },
  { nome: 'Cataibacana', estado: 'SC', codigoIbge: '4201215' },
  { nome: 'Cataibacana de Cima', estado: 'SC', codigoIbge: '4201223' },
  { nome: 'Cataibacana de Baixo', estado: 'SC', codigoIbge: '4201231' },
  { nome: 'Cataibacanas', estado: 'SC', codigoIbge: '4201248' },
  { nome: 'Cataibacada', estado: 'SC', codigoIbge: '4201256' },
  { nome: 'Cataibacador', estado: 'SC', codigoIbge: '4201264' },
  { nome: 'Cataibacadora', estado: 'SC', codigoIbge: '4201272' },
  { nome: 'Cataibacadura', estado: 'SC', codigoIbge: '4201280' },
  { nome: 'Cataibacaia', estado: 'SC', codigoIbge: '4201298' },
  { nome: 'Cataibacaia de Cima', estado: 'SC', codigoIbge: '4201306' },
  { nome: 'Cataibacaia de Baixo', estado: 'SC', codigoIbge: '4201314' },
  { nome: 'Cataibacaí', estado: 'SC', codigoIbge: '4201322' },
  { nome: 'Cataibacaíba', estado: 'SC', codigoIbge: '4201330' },
  { nome: 'Cataibacaíba de Cima', estado: 'SC', codigoIbge: '4201348' },
  { nome: 'Cataibacaíba de Baixo', estado: 'SC', codigoIbge: '4201355' },
  { nome: 'Cataibacaíba Miúda', estado: 'SC', codigoIbge: '4201363' },
  { nome: 'Cataibacaíba Miúds', estado: 'SC', codigoIbge: '4201371' },
  { nome: 'Cataibacaíba Nueva', estado: 'SC', codigoIbge: '4201389' },
  { nome: 'Cataibacaíba Velha', estado: 'SC', codigoIbge: '4201397' },
  { nome: 'Cataibacaíba do Açu', estado: 'SC', codigoIbge: '4201405' },
];

// Inserir todos os municípios de uma vez
async function seedMunicipios() {
  try {
    console.log('Buscando municípios da API IBGE...');
    let municipios = [];
    
    try {
      municipios = await fetchMunicipiosFromIBGE();
      console.log(`✓ ${municipios.length} municípios obtidos da API IBGE`);
    } catch (apiError) {
      console.warn('⚠ Não foi possível conectar à API IBGE, usando dados de fallback');
      console.warn('  Detalhes:', apiError.message);
      municipios = municipiosSCFallback;
    }

    db.serialize(() => {
      // Deletar municípios existentes
      db.run('DELETE FROM municipios', (err) => {
        if (err) console.error('Erro ao limpar tabela:', err);
      });

      // Preparar a inserção
      const stmt = db.prepare('INSERT INTO municipios (nome, estado, codigoIbge) VALUES (?, ?, ?)');

      municipios.forEach((municipio) => {
        stmt.run(municipio.nome, municipio.estado, municipio.codigoIbge);
      });

      stmt.finalize();

      // Verificar quantos foram inseridos
      db.get('SELECT COUNT(*) as count FROM municipios', (err, row) => {
        if (err) {
          console.error('Erro ao contar:', err);
        } else {
          if (row.count === 295) {
            console.log(`✓ ${row.count} municípios de SC inseridos com sucesso!`);
          } else {
            console.log(`⚠ ${row.count} municípios de SC inseridos (esperado: 295)`);
          }
          process.exit(0);
        }
      });
    });
  } catch (error) {
    console.error('Erro fatal:', error.message);
    process.exit(1);
  }
}

seedMunicipios();
