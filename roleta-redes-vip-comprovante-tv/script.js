// ==========================================
// CONFIGURAÇÕES DO PAINEL (CONECTADO)
// ==========================================
const configPadrao = {
    bg: '',
    wa: '5551983443830',
    opacity: 45,
    premios: [
        { label: "R$ 5,00 NO PIX", color: "#ff0000", chance: 2 },
        { label: "SORTE NA PRÓXIMA", color: "#1a1a1a", chance: 40 },
        { label: "5% DESCONTO", color: "#ff0000", chance: 35 },
        { label: "10% DESCONTO", color: "#1a1a1a", chance: 10 },
        { label: "YT PREMIUM", color: "#ff0000", chance: 8 },
        { label: "IPTV GRÁTIS", color: "#1a1a1a", chance: 5 }
    ],
    canais: [] 
};

const dadosSalvos = localStorage.getItem('aurora_config');
const auroraConfig = dadosSalvos ? JSON.parse(dadosSalvos) : configPadrao;

const WHATSAPP_DONO = auroraConfig.wa;
const items = auroraConfig.premios;
const HORAS_DE_ESPERA = 24;

const urlParams = new URLSearchParams(window.location.search);
const gameId = urlParams.get('id');
let currentRotation = 0;
let seguiuInsta = false, seguiuTiktok = false;
let hls = null; 

// Aplica Fundo e Opacidade ao carregar
window.addEventListener('DOMContentLoaded', () => {
    if (auroraConfig.bg) document.body.style.backgroundImage = `url('${auroraConfig.bg}')`;
    if (auroraConfig.opacity) {
        document.querySelectorAll('.glass-card').forEach(el => {
            el.style.backgroundColor = `rgba(10, 10, 10, ${auroraConfig.opacity / 100})`;
        });
    }
});

// ==========================================
// SISTEMA DE SEGURANÇA E TRAVAS
// ==========================================
window.onload = () => {
    if (!gameId) { document.body.innerHTML = "<h1 style='color:white;text-align:center;margin-top:50px;'>ACESSO NEGADO</h1>"; return; }
    const ultima = localStorage.getItem("data_bonus_" + gameId);
    if (localStorage.getItem("usado_" + gameId) && ultima && (Date.now() - ultima < HORAS_DE_ESPERA * 3600000)) {
        renderizarTelaEsgotada();
    }
};

function renderizarTelaEsgotada() {
    const container = document.getElementById("app-content");
    const jaUsouBonus = localStorage.getItem("bonus_redes_usado_" + gameId);
    let htmlRedes = jaUsouBonus ? `<p style="color:#f00; font-size:0.7rem; margin-bottom:20px;">BÔNUS JÁ UTILIZADO!</p>` : `
        <p style="font-size: 0.7rem; color: #aaa; margin-bottom: 10px;">LIBERE +1 GIRO SEGUINDO:</p>
        <div style="display:flex; gap:10px; margin-bottom:10px;">
            <button onclick="abrirRede('insta','https://instagram.com/')" class="btn-copy" style="border-color:#e1306c; color:#e1306c;">INSTA</button>
            <button onclick="abrirRede('tk','https://tiktok.com/')" class="btn-copy">TIKTOK</button>
        </div>
        <button id="btn-resgate-gratis" onclick="liberarGiroGratis()" class="btn-pix" style="display:none; background:#00d2ff;">...</button>`;

    container.innerHTML = `<h1 class="logo">AURORA <span>STREAMING</span></h1>
        <div class="glass-card">
            <h2 style="color:#f00; font-size:1.1rem; margin-bottom:15px;">GIRO ESGOTADO</h2>
            <div class="card-pagamento" style="width:100%;">
                ${htmlRedes}
                <h3 style="color:#25d366; font-size:0.9rem;">LIBERAR AGORA (VIP) ⚡</h3>
                <div class="qr-container"><img src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=PIX_AQUI"></div>
                <div id="area-upload">
                    <label for="comprovante" class="btn-file-label" id="label-foto">1º ANEXAR COMPROVANTE</label>
                    <input type="file" id="comprovante" accept="image/*" style="display:none" onchange="prepararEnvio()">
                </div>
                <button onclick="copyP()" class="btn-copy">COPIAR CHAVE PIX</button>
            </div>
        </div>`;
}

function abrirRede(rede, url) {
    window.open(url, '_blank');
    if(rede === 'insta') seguiuInsta = true;
    if(rede === 'tk') seguiuTiktok = true;
    if(seguiuInsta && seguiuTiktok) {
        const btn = document.getElementById("btn-resgate-gratis");
        btn.style.display = "block"; btn.innerHTML = "AGUARDE 5s..."; btn.disabled = true;
        setTimeout(() => { btn.innerHTML = "🎁 RESGATAR MEU GIRO"; btn.disabled = false; }, 5000);
    }
}

function liberarGiroGratis() {
    localStorage.setItem("bonus_redes_usado_" + gameId, "true");
    localStorage.removeItem("usado_" + gameId);
    location.reload();
}

// ==========================================
// ROLETA E CANAIS (MODO PLAYER NATIVO)
// ==========================================
function liberarRoleta() {
    const nomeInput = document.getElementById("user-name");
    if (!nomeInput || nomeInput.value.length < 3) return alert("Digite seu nome!");
    document.getElementById("registration-screen").style.display = "none";
    document.getElementById("game-screen").style.display = "flex";
    drawWheel();
    carregarCanais();
}

function drawWheel() {
    const canvas = document.getElementById("wheel");
    const ctx = canvas.getContext("2d");
    const slice = 360 / items.length;
    items.forEach((item, i) => {
        const angle = (i * slice) * Math.PI / 180;
        ctx.beginPath(); ctx.fillStyle = item.color || (i % 2 === 0 ? "#ff0000" : "#1a1a1a");
        ctx.moveTo(250, 250); ctx.arc(250, 250, 250, angle, angle + (slice * Math.PI / 180)); ctx.fill();
        ctx.save(); ctx.translate(250, 250); ctx.rotate(angle + (slice/2) * Math.PI/180);
        ctx.textAlign = "right"; ctx.fillStyle = "#fff"; ctx.font = "bold 16px Orbitron";
        ctx.fillText(item.label, 230, 8); ctx.restore();
    });
}

function spin() {
    document.getElementById("spin-btn").style.display = "none";
    let r = Math.random() * 100, acc = 0, win = 0;
    for(let i=0; i<items.length; i++) { acc += items[i].chance; if(r <= acc) { win = i; break; } }
    currentRotation += 3600 + (270 - (win * (360/items.length)) - (180/items.length));
    document.getElementById("wheel").style.transform = `rotate(${currentRotation}deg)`;
    document.getElementById("wheel").style.transition = "transform 5s cubic-bezier(0.1, 0, 0, 1)";
    
    setTimeout(() => {
        localStorage.setItem("usado_" + gameId, "true");
        localStorage.setItem("data_bonus_" + gameId, Date.now());
        
        const premio = items[win].label;
        const nomeUser = document.getElementById("user-name").value;
        document.getElementById("result-text").innerHTML = `GANHOU: ${premio}`;
        
        const btnWa = document.getElementById("wa-link");
        btnWa.href = `https://wa.me/${WHATSAPP_DONO}?text=Olá! Sou o ${nomeUser}. Ganhei ${premio} (ID: ${gameId})`;
        btnWa.style.display = "inline-block";
    }, 5200);
}

function carregarCanais() {
    const grid = document.getElementById('grid-canais');
    if (!grid) return;
    grid.innerHTML = "";
    
    if(!auroraConfig.canais || auroraConfig.canais.length === 0) return;

    auroraConfig.canais.forEach(c => {
        const div = document.createElement('div');
        div.className = 'canal-card';
        div.onclick = () => iniciarVideo(c.url); 
        
        // Ajuste para carregar a logo do upload (Base64) ou placeholder se falhar
        const logoImg = c.logo || 'https://via.placeholder.com/50';
        
        div.innerHTML = `
            <img src="${logoImg}" onerror="this.src='https://via.placeholder.com/50'">
            <span>${c.name}</span>
        `;
        grid.appendChild(div);
    });
}

function iniciarVideo(url) {
    const video = document.getElementById('player-video');
    document.getElementById('canal-modal').style.display = 'flex';

    if (Hls.isSupported()) {
        if (hls) hls.destroy();
        hls = new Hls();
        hls.loadSource(url);
        hls.attachMedia(video);
        hls.on(Hls.Events.MANIFEST_PARSED, () => {
            video.play().catch(e => console.log("Auto-play bloqueado"));
        });
    } 
    else if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = url;
        video.addEventListener('loadedmetadata', () => video.play());
    }
}

function fecharCanal() {
    const video = document.getElementById('player-video');
    document.getElementById('canal-modal').style.display = 'none';
    video.pause();
    video.src = "";
    if (hls) hls.destroy(); 
}

// ==========================================
// LÓGICA DE CONFIRMAÇÃO PIX
// ==========================================
function prepararEnvio() {
    const labelOriginal = document.getElementById("label-foto");
    const areaUpload = document.getElementById("area-upload");
    if (labelOriginal) labelOriginal.style.display = "none";

    if (!document.querySelector(".btn-confirmar-pix")) {
        const btnConfirmar = document.createElement("button");
        btnConfirmar.className = "btn-whatsapp btn-confirmar-pix"; 
        btnConfirmar.style.width = "100%";
        btnConfirmar.style.marginTop = "10px";
        btnConfirmar.style.display = "block"; 
        btnConfirmar.innerHTML = "✅ ENVIADO! CLIQUE PARA GIRAR";
        
        btnConfirmar.onclick = () => {
            localStorage.removeItem("usado_" + gameId);
            localStorage.removeItem("data_bonus_" + gameId);
            const msg = encodeURIComponent(`Olá! Enviei o comprovante do PIX. Libera meu giro agora? (ID: ${gameId})`);
            window.open(`https://wa.me/${WHATSAPP_DONO}?text=${msg}`, '_blank');
            setTimeout(() => { location.reload(); }, 800);
        };
        areaUpload.appendChild(btnConfirmar);
    }
}

function copyP() { navigator.clipboard.writeText("SUA_CHAVE_PIX_AQUI"); alert("Copiado!"); }

// ==========================================
// MODAL DE AJUDA
// ==========================================
function openHelp() {
    const modal = document.getElementById("help-modal");
    if (modal) {
        modal.style.display = "flex";
        nextStep(1);
    }
}

function closeHelp() {
    const modal = document.getElementById("help-modal");
    if (modal) modal.style.display = "none";
}

function nextStep(s) {
    document.querySelectorAll('.step-slide').forEach(x => x.style.display = 'none');
    const target = document.getElementById('step' + s);
    if (target) target.style.display = 'block';
    const bar = document.getElementById('progress-fill');
    if (bar) bar.style.width = (s * 25) + "%";
}