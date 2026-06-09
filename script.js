const CHAVE = 'e5129f103b70c6042dc8380a62ee8e1b';

const fundos = {
  limpo:      'linear-gradient(135deg, #f7971e, #ffd200)',
  nuvens:     'linear-gradient(135deg, #606c88, #3f4c6b)',
  chuva:      'linear-gradient(135deg, #1e3c72, #2a5298)',
  neve:       'linear-gradient(135deg, #e0eafc, #cfdef3)',
  tempestade: 'linear-gradient(135deg, #0f0c29, #302b63)',
  neblina:    'linear-gradient(135deg, #3e5151, #decba4)',
  padrao:     'linear-gradient(135deg, #1a1a2e, #16213e)',
};

const icones = {
  limpo:      '☀️',
  nuvens:     '☁️',
  chuva:      '🌧️',
  neve:       '❄️',
  tempestade: '⛈️',
  neblina:    '🌫️',
  padrao:     '🌤️',
};

const nomesDias = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

function categoriaClima(id) {
  if (id === 800)             return 'limpo';
  if (id >= 801 && id <= 804) return 'nuvens';
  if (id >= 500 && id <= 531) return 'chuva';
  if (id >= 600 && id <= 622) return 'neve';
  if (id >= 200 && id <= 232) return 'tempestade';
  if (id >= 700 && id <= 781) return 'neblina';
  return 'padrao';
}

async function buscarClima() {
  const cidade = document.getElementById('cidade').value.trim();
  const resultado = document.getElementById('resultado');
  const erro = document.getElementById('erro');

  resultado.classList.add('escondido');
  erro.classList.add('escondido');

  if (!cidade) return;

  try {
    // Clima atual
    const urlAtual = `https://api.openweathermap.org/data/2.5/weather?q=${cidade}&appid=${CHAVE}&units=metric&lang=pt_br`;
    const respostaAtual = await fetch(urlAtual);
    const dadosAtual = await respostaAtual.json();

    if (dadosAtual.cod !== 200) {
      erro.classList.remove('escondido');
      return;
    }

    const categoria = categoriaClima(dadosAtual.weather[0].id);
    document.body.style.background = fundos[categoria];
    document.getElementById('nome-cidade').textContent = `${dadosAtual.name}, ${dadosAtual.sys.country}`;
    document.getElementById('icone-clima').textContent = icones[categoria];
    document.getElementById('temperatura').textContent = `${Math.round(dadosAtual.main.temp)}°C`;
    document.getElementById('descricao').textContent = dadosAtual.weather[0].description;

    // Previsão 5 dias
    const urlPrevisao = `https://api.openweathermap.org/data/2.5/forecast?q=${cidade}&appid=${CHAVE}&units=metric&lang=pt_br`;
    const respostaPrevisao = await fetch(urlPrevisao);
    const dadosPrevisao = await respostaPrevisao.json();

    // Pega 1 entrada por dia (ao meio-dia)
    const porDia = {};
    dadosPrevisao.list.forEach(item => {
      const data = new Date(item.dt * 1000);
      const chave = data.toDateString();
      const hora = data.getHours();
      if (!porDia[chave] || Math.abs(hora - 12) < Math.abs(new Date(porDia[chave].dt * 1000).getHours() - 12)) {
        porDia[chave] = item;
      }
    });

    const dias = Object.values(porDia).slice(0, 5);
    const previsaoDiv = document.getElementById('previsao');
    previsaoDiv.innerHTML = '';

    dias.forEach(item => {
      const data = new Date(item.dt * 1000);
      const nomeDia = nomesDias[data.getDay()];
      const cat = categoriaClima(item.weather[0].id);
      const temp = Math.round(item.main.temp);

      previsaoDiv.innerHTML += `
        <div class="dia">
          <span class="dia-nome">${nomeDia}</span>
          <span class="dia-icone">${icones[cat]}</span>
          <span class="dia-temp">${temp}°C</span>
        </div>
      `;
    });

    resultado.classList.remove('escondido');

  } catch {
    erro.classList.remove('escondido');
  }
}

document.getElementById('cidade').addEventListener('keydown', function(e) {
  if (e.key === 'Enter') buscarClima();
});