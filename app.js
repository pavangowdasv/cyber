document.addEventListener('DOMContentLoaded', () => {
    initClock();
    initWebcam();
    initThreatMap();
    initLogs();
    initMetrics();
    initAIDetection();
});

function initClock() {
    const clockEl = document.getElementById('clock');
    setInterval(() => {
        clockEl.textContent = new Date().toISOString().slice(11, 19);
    }, 1000);
}

async function initWebcam() {
    const video = document.getElementById('webcam');
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        video.srcObject = stream;
    } catch (err) {
        console.error("Camera access denied.", err);
        video.style.background = `repeating-linear-gradient(45deg, #0a0a0a, #0a0a0a 10px, #111 10px, #111 20px)`;
    }
}

function initAIDetection() {
    const box = document.getElementById('target-box');
    const label = document.getElementById('target-label');
    const videoContainer = document.querySelector('.video-container');
    
    setInterval(() => {
        if (Math.random() > 0.3) {
            box.style.display = 'block';
            const boxWidth = 120 + Math.random() * 80;
            const boxHeight = boxWidth * 1.2;
            const maxLeft = videoContainer.clientWidth - boxWidth;
            const maxTop = videoContainer.clientHeight - boxHeight;
            
            const left = Math.random() * maxLeft;
            const top = Math.random() * maxTop;
            
            box.style.left = `${left}px`;
            box.style.top = `${top}px`;
            box.style.width = `${boxWidth}px`;
            box.style.height = `${boxHeight}px`;

            if (Math.random() > 0.8) {
                box.className = 'target-box threat';
                label.textContent = `UNAUTHORIZED - IP:${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}.x.x`;
                addLog('critical', `BIOMETRIC MISMATCH: UNAUTHORIZED ENTITY DETECTED.`);
            } else {
                box.className = 'target-box';
                label.textContent = `AUTH: CLEARANCE_LEVEL_${Math.floor(Math.random() * 5) + 1}`;
            }

            setTimeout(() => {
                box.style.left = `${left + (Math.random() * 10 - 5)}px`;
                box.style.top = `${top + (Math.random() * 10 - 5)}px`;
            }, 500);
        } else {
            box.style.display = 'none';
        }
    }, 3000);
}

function initThreatMap() {
    const canvas = document.getElementById('networkMap');
    if(!canvas) return;
    const ctx = canvas.getContext('2d');
    
    let width = canvas.width = canvas.parentElement.clientWidth;
    let height = canvas.height = canvas.parentElement.clientHeight;

    window.addEventListener('resize', () => {
        width = canvas.width = canvas.parentElement.clientWidth;
        height = canvas.height = canvas.parentElement.clientHeight;
    });

    const nodes = Array.from({length: 40}, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        isThreat: Math.random() > 0.85
    }));

    function draw() {
        ctx.clearRect(0, 0, width, height);
        nodes.forEach(node => {
            node.x += node.vx;
            node.y += node.vy;
            if (node.x < 0 || node.x > width) node.vx *= -1;
            if (node.y < 0 || node.y > height) node.vy *= -1;
        });

        ctx.lineWidth = 1;
        for (let i = 0; i < nodes.length; i++) {
            for (let j = i + 1; j < nodes.length; j++) {
                const dist = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
                if (dist < 150) {
                    ctx.beginPath();
                    ctx.moveTo(nodes[i].x, nodes[i].y);
                    ctx.lineTo(nodes[j].x, nodes[j].y);
                    
                    if (nodes[i].isThreat || nodes[j].isThreat) {
                        ctx.strokeStyle = `rgba(255, 42, 84, ${1 - dist/150})`;
                        if(Math.random() > 0.995) addLog('warning', `SUSPICIOUS LATERAL MOVEMENT DETECTED.`);
                    } else {
                        ctx.strokeStyle = `rgba(0, 242, 254, ${1 - dist/150})`;
                    }
                    ctx.stroke();
                }
            }
        }

        nodes.forEach(node => {
            ctx.beginPath();
            ctx.arc(node.x, node.y, node.isThreat ? 4 : 2, 0, Math.PI * 2);
            ctx.fillStyle = node.isThreat ? '#FF2A54' : '#00F2FE';
            ctx.fill();
            if (node.isThreat) {
                ctx.shadowBlur = 10;
                ctx.shadowColor = '#FF2A54';
                ctx.arc(node.x, node.y, 6, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(255, 42, 84, 0.2)';
                ctx.fill();
                ctx.shadowBlur = 0;
            }
        });
        requestAnimationFrame(draw);
    }
    draw();
}

function initLogs() {
    addLog('info', 'SYSTEM INITIALIZED. NEURAL NETWORKS ONLINE.');
    addLog('info', 'BIOMETRIC SURVEILLANCE MODULE: ACTIVE.');

    const messages = [
        "PACKET INTERCEPTED: SQL INJECTION PATTERN.",
        "ANOMALOUS TRAFFIC SPIKE FROM AS3356.",
        "AUTH FAILED: INVALID JWT SIGNATURE.",
        "DDoS MITIGATION ENGAGED ON EDGE SERVER.",
        "DEEP PACKET INSPECTION: CLEARANCE GRANTED.",
        "PORT SCAN DETECTED ON TCP/443.",
        "UPDATING THREAT SIGNATURES... [OK]",
        "ENCRYPTING LOCAL STORE..."
    ];

    setInterval(() => {
        const roll = Math.random();
        const type = roll > 0.90 ? 'critical' : roll > 0.7 ? 'warning' : 'info';
        const msg = messages[Math.floor(Math.random() * messages.length)];
        const ip = `${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}`;
        
        addLog(type, type === 'info' ? msg : `${msg} [SRC: ${ip}]`);
    }, 2500);
}

function addLog(type, message) {
    const container = document.getElementById('terminal-logs');
    if(!container) return;

    const entry = document.createElement('div');
    entry.className = `log-entry ${type}`;
    const time = new Date().toISOString().slice(11,19);
    
    // Process message for highlighting IP if critical
    let displayMsg = message;
    if (type === 'critical' || type === 'warning') {
        displayMsg = message.replace(/\[SRC: (.*?)\]/, '[SRC: <span class="log-ip">$1</span>]');
    }

    entry.innerHTML = `<span class="log-time">[${time}]</span> <span class="log-msg">${displayMsg}</span>`;
    container.appendChild(entry);
    container.scrollTop = container.scrollHeight;

    if (container.children.length > 50) container.removeChild(container.firstChild);

    if (type === 'critical') {
        const span = document.querySelector('.system-status span');
        span.textContent = "CRITICAL THREAT DETECTED";
        span.style.color = "var(--red)";
        document.querySelector('.pulsing-green').style.backgroundColor = "var(--red)";
        
        setTimeout(() => {
            span.textContent = "SYSTEM ONLINE: THREAT LEVEL ALPHA";
            span.style.color = "var(--green)";
            document.querySelector('.pulsing-green').style.backgroundColor = "var(--green)";
        }, 2000);
        
        const malwareEl = document.getElementById('malware-count');
        malwareEl.textContent = parseInt(malwareEl.textContent) + 1;
    }
}

function initMetrics() {
    setInterval(() => {
        document.getElementById('cpu-load').textContent = `${60 + Math.floor(Math.random() * 35)}%`;
        document.getElementById('ram-load').textContent = `${(5 + Math.random() * 2).toFixed(1)}TB`;
        document.getElementById('ping').textContent = `${8 + Math.floor(Math.random() * 20)}ms`;
    }, 2000);
}
