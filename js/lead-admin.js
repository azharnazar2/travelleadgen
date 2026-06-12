document.addEventListener("DOMContentLoaded", function() {
  const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwKB64oMh1z-KS0ktA3PcFQGFTCdk-5qVvxcn69RsG8xsDa_3Q126yKG_FOtP2iRIcE/exec";
  let allLeads = [];

  function renderDashboard(leads) {
    // Top Metrics
    const total = leads.length;
    const whatsappFirst = leads.filter(l => l.whatsapp).length;
    const multiCat = leads.filter(l => l.categories && l.categories.length > 1).length;

    document.getElementById("adminMetrics").innerHTML = `
      <article class="sf-card metric-card"><h3>Total Leads</h3><p class="val">${total}</p></article>
      <article class="sf-card metric-card"><h3>WhatsApp Submitted</h3><p class="val">${whatsappFirst}</p></article>
      <article class="sf-card metric-card"><h3>Multi-Category</h3><p class="val">${multiCat}</p></article>
    `;

    // Table
    const tbody = document.getElementById("leadTableBody");
    tbody.innerHTML = leads.map(lead => {
      const cats = Array.isArray(lead.categories) ? lead.categories : [];
      
      let waLinkHtml = '';
      if (lead.waLink && lead.waLink.trim() !== "") {
        waLinkHtml = `<a href="${lead.waLink}" target="_blank" style="display:inline-flex; align-items:center; justify-content:center; background:#25D366; color:white; width:28px; height:28px; border-radius:8px; text-decoration:none; box-shadow: 0 2px 5px rgba(37,211,102,0.3); transition: transform 0.2s;" title="Message on WhatsApp" onmouseover="this.style.transform='scale(1.1)'" onmouseout="this.style.transform='scale(1)'"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/></svg></a>`;
      }

      // Handle missing date safely
      let dateString = "N/A";
      if (lead.date) {
         try { dateString = new Date(lead.date).toLocaleDateString(); } 
         catch(e) { dateString = lead.date; }
      }

      return `
        <tr>
          <td style="color:#64748b; font-size:13px; white-space:nowrap;">${dateString}</td>
          <td style="font-weight:600; color:#0f172a; white-space:nowrap;">
            <div style="display:flex; align-items:center; gap:10px;">
              ${lead.whatsapp || ''}
              ${waLinkHtml}
            </div>
          </td>
          <td style="font-weight:700; color:#134e4a;">${lead.name || ''}</td>
          <td style="color:#475569; font-weight:500;">${lead.contact || ''}</td>
          <td><span style="display:inline-block; padding:4px 10px; border-radius:6px; background:#f1f5f9; color:#475569; font-size:13px; font-weight:600;">${lead.region || ''}</span></td>
          <td>${cats.map(c => `<span class="cat-badge">${c}</span>`).join('')}</td>
        </tr>
      `;
    }).join("");
    
    if (leads.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding: 64px; color: #64748b;">No leads match your search criteria.</td></tr>`;
    }

    // Overviews
    const catCounts = {};
    const regCounts = {};
    leads.forEach(l => {
      const cats = Array.isArray(l.categories) ? l.categories : [];
      cats.forEach(c => catCounts[c] = (catCounts[c] || 0) + 1);
      if (l.region) regCounts[l.region] = (regCounts[l.region] || 0) + 1;
    });

    document.getElementById("categoryStats").innerHTML = Object.entries(catCounts).sort((a,b)=>b[1]-a[1]).map(([cat, count]) => `
      <div style="display:flex; justify-content:space-between; padding:12px 0; border-bottom:1px solid #f1f5f9;">
        <span style="font-size:14px; color:#475569; font-weight:500;">${cat}</span>
        <span style="font-weight:700; color:#0f172a; background:#e2e8f0; padding:2px 8px; border-radius:999px; font-size:12px;">${count}</span>
      </div>
    `).join("");

    document.getElementById("regionStats").innerHTML = Object.entries(regCounts).sort((a,b)=>b[1]-a[1]).map(([reg, count]) => `
      <div style="display:flex; justify-content:space-between; padding:12px 0; border-bottom:1px solid #f1f5f9;">
        <span style="font-size:14px; color:#475569; font-weight:500;">${reg}</span>
        <span style="font-weight:700; color:#0f172a; background:#e2e8f0; padding:2px 8px; border-radius:999px; font-size:12px;">${count}</span>
      </div>
    `).join("");
  }

  function populateFilters(leads) {
    const allCategories = [...new Set(leads.flatMap(l => Array.isArray(l.categories) ? l.categories : []))].sort();
    const catFilter = document.getElementById("categoryFilter");
    catFilter.innerHTML = `<option value="">All Categories</option>`;
    allCategories.forEach(c => {
      catFilter.innerHTML += `<option value="${c}">${c}</option>`;
    });

    const allRegions = [...new Set(leads.map(l => l.region).filter(Boolean))].sort();
    const regFilter = document.getElementById("regionFilter");
    regFilter.innerHTML = `<option value="">All Regions</option>`;
    allRegions.forEach(r => {
      regFilter.innerHTML += `<option value="${r}">${r}</option>`;
    });
  }

  function applyFilters() {
    const term = document.getElementById("searchFilter").value.toLowerCase();
    const cat = document.getElementById("categoryFilter").value;
    const reg = document.getElementById("regionFilter").value;

    const filtered = allLeads.filter(l => {
      const wp = l.whatsapp ? l.whatsapp.toLowerCase() : "";
      const nm = l.name ? l.name.toLowerCase() : "";
      const rg = l.region ? l.region : "";
      const ct = Array.isArray(l.categories) ? l.categories : [];

      const matchSearch = wp.includes(term) || nm.includes(term);
      const matchCat = cat === "" || ct.includes(cat);
      const matchReg = reg === "" || rg === reg;
      return matchSearch && matchCat && matchReg;
    });

    renderDashboard(filtered);
  }

  // Setup event listeners
  document.getElementById("searchFilter").addEventListener("input", applyFilters);
  document.getElementById("categoryFilter").addEventListener("change", applyFilters);
  document.getElementById("regionFilter").addEventListener("change", applyFilters);

  // Initial Fetch
  function loadLeads() {
    const tbody = document.getElementById("leadTableBody");
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding: 64px; color: #64748b;">
      <div style="display:inline-block; animation: spin 1s linear infinite; margin-bottom:12px;">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a9 9 0 1 1-6.219-8.56"></path></svg>
      </div>
      <br>Syncing with Google Sheets...
    </td></tr>`;
    
    // Add CSS for spinner
    const style = document.createElement('style');
    style.innerHTML = `@keyframes spin { 100% { transform: rotate(360deg); } }`;
    document.head.appendChild(style);
    
    fetch(SCRIPT_URL)
      .then(res => res.json())
      .then(data => {
        if (data.status === "success") {
           allLeads = data.leads || [];
           
           // Remove "UI Preview" badge since we are live
           const badge = document.querySelector(".demo-badge");
           if (badge) badge.remove();
           
           renderDashboard(allLeads);
           populateFilters(allLeads);
        } else {
           alert("Error loading leads: " + data.message);
           tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding: 48px; color: #ef4444;">Failed to load leads: ${data.message}</td></tr>`;
        }
      })
      .catch(error => {
         console.error("Error fetching leads:", error);
         tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding: 48px; color: #ef4444;">A network error occurred while loading leads.</td></tr>`;
      });
  }


  // Login Logic
  const loginForm = document.getElementById("adminLoginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", function(e) {
      e.preventDefault();
      const u = document.getElementById("adminUser").value;
      const p = document.getElementById("adminPass").value;
      if (u === "000000" && p === "000000") {
        document.getElementById("adminLoginScreen").style.display = "none";
        document.getElementById("mainAdminContent").style.display = "block";
        loadLeads(); // Only load data after successful login
      } else {
        alert("Invalid credentials!");
      }
    });
  }

});
