// --- MODO 1: GRAFO PREDEFINIDO Y EXPLICACIÓN PASO A PASO ---
const nodos = {
  A: { x: 60,  y: 150 },
  B: { x: 180, y: 60  },
  C: { x: 180, y: 240 },
  D: { x: 320, y: 60  },
  E: { x: 320, y: 240 },
  F: { x: 440, y: 150 }
};

const aristas = [
  { u: 'A', v: 'B', peso: 4 },
  { u: 'A', v: 'C', peso: 2 },
  { u: 'B', v: 'C', peso: 1 },
  { u: 'B', v: 'D', peso: 5 },
  { u: 'C', v: 'D', peso: 8 },
  { u: 'C', v: 'E', peso: 10 },
  { u: 'D', v: 'E', peso: 2 },
  { u: 'D', v: 'F', peso: 6 },
  { u: 'E', v: 'F', peso: 3 }
];

const pasos = [
  {
    titulo: "Paso 0: Estado Inicial",
    texto: "Iniciamos en el origen A (distancia 0). Todos los demás nodos inician con distancia infinito (&infin;).",
    nodoActivo: "A",
    visitados: [],
    evaluando: [],
    tabla: { A: [0, '-'], B: ['&infin;', '-'], C: ['&infin;', '-'], D: ['&infin;', '-'], E: ['&infin;', '-'], F: ['&infin;', '-'] }
  },
  {
    titulo: "Paso 1: Evaluar vecinos de A",
    texto: "Desde A (0), sus vecinos directos son B (0+4=4) y C (0+2=2). Como son menores a &infin;, se actualizan en la tabla.",
    nodoActivo: "A",
    visitados: ["A"],
    evaluando: ["B", "C"],
    tabla: { A: [0, '-'], B: [4, 'A'], C: [2, 'A'], D: ['&infin;', '-'], E: ['&infin;', '-'], F: ['&infin;', '-'] }
  },
  {
    titulo: "Paso 2: Saltar al menor no visitado (C)",
    texto: "El nodo no visitado más cercano es C (distancia 2). C pasa a ser el nodo activo.",
    nodoActivo: "C",
    visitados: ["A"],
    evaluando: [],
    tabla: { A: [0, '-'], B: [4, 'A'], C: [2, 'A'], D: ['&infin;', '-'], E: ['&infin;', '-'], F: ['&infin;', '-'] }
  },
  {
    titulo: "Paso 3: Actualizar vecinos de C",
    texto: "Evaluamos conexiones de C: A B es 2+1=3 (como 3 < 4, se actualiza B a 3). C a D (2+8=10) y C a E (2+10=12).",
    nodoActivo: "C",
    visitados: ["A", "C"],
    evaluando: ["B", "D", "E"],
    tabla: { A: [0, '-'], B: [3, 'C'], C: [2, 'A'], D: [10, 'C'], E: [12, 'C'], F: ['&infin;', '-'] }
  },
  {
    titulo: "Paso 4: Saltar al menor no visitado (B)",
    texto: "El siguiente nodo más cercano es B (distancia 3). Su único vecino relevante no visitado es D. Calculamos 3 + 5 = 8. Como 8 < 10, D se actualiza a 8.",
    nodoActivo: "B",
    visitados: ["A", "C", "B"],
    evaluando: ["D"],
    tabla: { A: [0, '-'], B: [3, 'C'], C: [2, 'A'], D: [8, 'B'], E: [12, 'C'], F: ['&infin;', '-'] }
  },
  {
    titulo: "Paso 5: Saltar a D y evaluar vecinos",
    texto: "El menor no visitado es D (distancia 8). Evaluamos E (8+2=10, menor a 12 &rarr; actualiza a 10) y F (8+6=14).",
    nodoActivo: "D",
    visitados: ["A", "C", "B", "D"],
    evaluando: ["E", "F"],
    tabla: { A: [0, '-'], B: [3, 'C'], C: [2, 'A'], D: [8, 'B'], E: [10, 'D'], F: [14, 'D'] }
  },
  {
    titulo: "Paso 6: Saltar a E y actualizar F",
    texto: "El menor es E (10). Evaluamos F a través de E: 10 + 3 = 13. Como 13 < 14, se actualiza la distancia final de F a 13.",
    nodoActivo: "E",
    visitados: ["A", "C", "B", "D", "E"],
    evaluando: ["F"],
    tabla: { A: [0, '-'], B: [3, 'C'], C: [2, 'A'], D: [8, 'B'], E: [10, 'D'], F: [13, 'E'] }
  },
  {
    titulo: "Paso 7: Llegada a F (Ruta Óptima)",
    texto: "Llegamos a F. Reconstruyendo predecesores (F &larr; E &larr; D &larr; B &larr; C &larr; A), la ruta más corta es A-C-B-D-E-F con costo 13.",
    nodoActivo: "F",
    visitados: ["A", "C", "B", "D", "E", "F"],
    evaluando: [],
    tabla: { A: [0, '-'], B: [3, 'C'], C: [2, 'A'], D: [8, 'B'], E: [10, 'D'], F: [13, 'E'] }
  }
];

let pasoActual = 0;

function renderizarPaso() {
  const p = pasos[pasoActual];
  
  document.getElementById('pasoTitulo').innerText = p.titulo;
  document.getElementById('pasoTexto').innerHTML = p.texto;
  
  document.getElementById('btnAnt').disabled = pasoActual === 0;
  document.getElementById('btnSig').disabled = pasoActual === pasos.length - 1;

  const tbody = document.getElementById('tablaCuerpo');
  tbody.innerHTML = '';
  Object.keys(p.tabla).forEach(nodo => {
    const row = document.createElement('tr');
    row.innerHTML = `<td><strong>${nodo}</strong></td><td>${p.tabla[nodo][0]}</td><td>${p.tabla[nodo][1]}</td>`;
    tbody.appendChild(row);
  });

  dibujarGrafo(p);
}

function dibujarGrafo(p) {
  const canvas = document.getElementById('grafoCanvas');
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  aristas.forEach(a => {
    const u = nodos[a.u];
    const v = nodos[a.v];
    
    ctx.beginPath();
    ctx.moveTo(u.x, u.y);
    ctx.lineTo(v.x, v.y);
    ctx.strokeStyle = '#444455';
    ctx.lineWidth = 2;
    ctx.stroke();

    const mx = (u.x + v.x) / 2;
    const my = (u.y + v.y) / 2;
    ctx.fillStyle = '#1b1d2a';
    ctx.fillRect(mx - 10, my - 10, 20, 20);
    ctx.fillStyle = '#20b2aa';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(a.peso, mx, my);
  });

  Object.keys(nodos).forEach(n => {
    const pos = nodos[n];
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, 18, 0, Math.PI * 2);

    if (n === p.nodoActivo) ctx.fillStyle = '#e3a857'; // Activo
    else if (p.evaluando.includes(n)) ctx.fillStyle = '#d9534f'; // Evaluando
    else if (p.visitados.includes(n)) ctx.fillStyle = '#5cb85c'; // Visitado
    else ctx.fillStyle = '#333344';

    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(n, pos.x, pos.y);
  });
}

function cambiarPaso(dir) {
  pasoActual += dir;
  if (pasoActual < 0) pasoActual = 0;
  if (pasoActual >= pasos.length) pasoActual = pasos.length - 1;
  renderizarPaso();
}

function reiniciarPaso() {
  pasoActual = 0;
  renderizarPaso();
}

// --- MODO 2: LABORATORIO DEDICADO DE TOPOLOGÍAS ---
function generarGrafoPersonalizado() {
  const tipo = document.getElementById('tipoTopologia').value;
  const n = parseInt(document.getElementById('numNodos').value);
  const canvas = document.getElementById('labCanvas');
  const ctx = canvas.getContext('2d');
  
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  let labNodos = [];
  let labAristas = [];
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;
  const radio = 100;

  // Generar coordenadas según tipo
  if (tipo === 'estrella') {
    labNodos.push({ id: 'N0', x: cx, y: cy });
    for (let i = 1; i < n; i++) {
      let angulo = ((i - 1) * 2 * Math.PI) / (n - 1);
      labNodos.push({ id: `N${i}`, x: cx + radio * Math.cos(angulo), y: cy + radio * Math.sin(angulo) });
      labAristas.push({ u: 0, v: i, peso: Math.floor(Math.random() * 9) + 1 });
    }
  } else if (tipo === 'ciclo' || tipo === 'lineal') {
    for (let i = 0; i < n; i++) {
      let angulo = (i * 2 * Math.PI) / n;
      labNodos.push({ id: `N${i}`, x: cx + radio * Math.cos(angulo), y: cy + radio * Math.sin(angulo) });
      if (i > 0) labAristas.push({ u: i - 1, v: i, peso: Math.floor(Math.random() * 9) + 1 });
    }
    if (tipo === 'ciclo') labAristas.push({ u: n - 1, v: 0, peso: Math.floor(Math.random() * 9) + 1 });
  } else if (tipo === 'malla') {
    let cols = Math.ceil(Math.sqrt(n));
    for (let i = 0; i < n; i++) {
      let r = Math.floor(i / cols);
      let c = i % cols;
      labNodos.push({ id: `N${i}`, x: cx - 80 + c * 80, y: cy - 60 + r * 80 });
    }
    for (let i = 0; i < n; i++) {
      if ((i + 1) % cols !== 0 && i + 1 < n) labAristas.push({ u: i, v: i + 1, peso: Math.floor(Math.random() * 9) + 1 });
      if (i + cols < n) labAristas.push({ u: i, v: i + cols, peso: Math.floor(Math.random() * 9) + 1 });
    }
  }

  // Dibujar Aristas Laboratorio
  labAristas.forEach(a => {
    const u = labNodos[a.u];
    const v = labNodos[a.v];
    ctx.beginPath();
    ctx.moveTo(u.x, u.y);
    ctx.lineTo(v.x, v.y);
    ctx.strokeStyle = '#555577';
    ctx.lineWidth = 2;
    ctx.stroke();

    const mx = (u.x + v.x) / 2;
    const my = (u.y + v.y) / 2;
    ctx.fillStyle = '#1b1d2a';
    ctx.fillRect(mx - 8, my - 8, 16, 16);
    ctx.fillStyle = '#e3a857';
    ctx.font = '11px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(a.peso, mx, my);
  });

  // Dibujar Nodos Laboratorio
  labNodos.forEach(node => {
    ctx.beginPath();
    ctx.arc(node.x, node.y, 16, 0, Math.PI * 2);
    ctx.fillStyle = '#20b2aa';
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(node.id, node.x, node.y);
  });
}

// Inicializar ambas funciones al cargar la página
window.onload = function() {
  renderizarPaso();
  generarGrafoPersonalizado();
};