document.getElementById('numProcesses').addEventListener('input', function () {
    const container = document.getElementById('processInputs');
    container.innerHTML = '';
    const num = parseInt(this.value);
    for (let i = 0; i < num; i++) {
      const input = document.createElement('div');
      input.innerHTML = `
        <label>Process P${i + 1} Burst Time:
          <input type="number" class="burst" min="1" required>
        </label>`;
      container.appendChild(input);
    }
  });
  
  document.getElementById('inputForm').addEventListener('submit', function (e) {
    e.preventDefault();
  
    const bursts = Array.from(document.querySelectorAll('.burst')).map(input => parseInt(input.value));
    const quantum = parseInt(document.getElementById('quantum').value);
  
    const processes = bursts.map((burst, i) => ({
      id: i + 1,
      burst,
      remaining: burst,
      start: -1,
      waiting: 0,
      turnaround: 0
    }));
  
    const gantt = [];
    let queue = [...Array(processes.length).keys()];
    let time = 0;
  
    while (queue.length > 0) {
      const i = queue.shift();
      const p = processes[i];
  
      if (p.start === -1) p.start = time;
  
      const run = Math.min(quantum, p.remaining);
      gantt.push({ pid: p.id, start: time, end: time + run });
  
      time += run;
      p.remaining -= run;
  
      if (p.remaining > 0) {
        queue.push(i);
      } else {
        p.turnaround = time;
        p.waiting = p.turnaround - p.burst;
      }
    }
  
    displayOutput(processes, gantt);
  });
  
  function displayOutput(processes, gantt) {
    document.getElementById('output').style.display = 'block';
  
    const ganttDiv = document.getElementById('ganttChart');
    ganttDiv.innerHTML = '';
    gantt.forEach(block => {
      const div = document.createElement('div');
      div.className = 'gantt-block';
      div.style.width = (block.end - block.start) * 20 + 'px';
      div.textContent = 'P' + block.pid;
      ganttDiv.appendChild(div);
    });
  
    const tbody = document.querySelector('#processTable tbody');
    tbody.innerHTML = '';
    let totalWait = 0, totalTurnaround = 0;
    processes.forEach(p => {
      totalWait += p.waiting;
      totalTurnaround += p.turnaround;
      const row = `<tr>
        <td>P${p.id}</td>
        <td>${p.burst}</td>
        <td>${p.start}</td>
        <td>${p.waiting}</td>
        <td>${p.turnaround}</td>
      </tr>`;
      tbody.innerHTML += row;
    });
  
    document.getElementById('averages').textContent = `
      Average Waiting Time: ${(totalWait / processes.length).toFixed(2)},
      Turnaround Time: ${(totalTurnaround / processes.length).toFixed(2)}
    `;
  }
  