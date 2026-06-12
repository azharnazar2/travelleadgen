document.addEventListener("DOMContentLoaded", function() {
  const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwKB64oMh1z-KS0ktA3PcFQGFTCdk-5qVvxcn69RsG8xsDa_3Q126yKG_FOtP2iRIcE/exec";
  
  const categories = [
    "Stay / Property Host",
    "Tours",
    "Guide",
    "Activity / Experience",
    "Driver / Transport",
    "Service Provider",
    "Travel Agency / Business",
    "Social Media Influencer",
    "Other"
  ];

  const categoryContainer = document.getElementById("leadCategories");
  
  if (categoryContainer) {
    categoryContainer.innerHTML = categories.map(cat => `
      <label class="sf-chip-checkbox" style="display:inline-flex; align-items:center;">
        <input type="checkbox" name="leadCategory" value="${cat}">
        <span style="padding:10px 16px; border:2px solid #e2e8f0; border-radius:10px; cursor:pointer; font-size:14px; font-weight:500; color:#475569; transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1); background:#f8fafc; user-select: none;">${cat}</span>
      </label>
    `).join("");
    
    // Add active styling logic for checkboxes
    const checkboxes = categoryContainer.querySelectorAll('input[type="checkbox"]');
    checkboxes.forEach(cb => {
      cb.addEventListener('change', function() {
        const span = this.nextElementSibling;
        if (this.checked) {
          span.style.background = '#f0fdf4';
          span.style.borderColor = '#10b981';
          span.style.color = '#047857';
          span.style.boxShadow = '0 2px 8px rgba(16, 185, 129, 0.15)';
          span.style.transform = 'translateY(-1px)';
        } else {
          span.style.background = '#f8fafc';
          span.style.borderColor = '#e2e8f0';
          span.style.color = '#475569';
          span.style.boxShadow = 'none';
          span.style.transform = 'none';
        }
      });
    });
  }

  const form = document.getElementById("leadCaptureForm");
  const formWrap = document.getElementById("leadFormWrap");
  const successWrap = document.getElementById("leadSuccessWrap");

  if (form) {
    form.addEventListener("submit", function(e) {
      e.preventDefault();
      
      const checkedCats = Array.from(document.querySelectorAll('input[name="leadCategory"]:checked'));
      if (checkedCats.length === 0) {
        alert("Please select at least one category.");
        return;
      }
      
      const btn = form.querySelector("button[type='submit']");
      const originalText = btn.textContent;
      btn.textContent = "Submitting...";
      btn.disabled = true;

      let waRaw = document.getElementById("leadWhatsapp").value.trim();
      let digitsOnly = waRaw.replace(/\D/g, "");
      if (digitsOnly.startsWith("92") && digitsOnly.length === 12) {
        digitsOnly = digitsOnly.substring(2);
      }
      if (digitsOnly.startsWith("0")) {
        digitsOnly = digitsOnly.substring(1);
      }
      
      if (digitsOnly.length !== 10 || !digitsOnly.startsWith("3")) {
        alert("Please enter a valid Pakistani WhatsApp number. It should be exactly 10 digits starting with 3 (e.g. 300 1234567).");
        btn.textContent = originalText;
        btn.disabled = false;
        return;
      }
      
      let finalWhatsapp = "+92 " + digitsOnly;
      
      const payload = {
        whatsapp: finalWhatsapp,
        name: document.getElementById("leadName").value,
        contact: document.getElementById("leadContact").value,
        region: document.getElementById("leadRegion").value,
        categories: checkedCats.map(c => c.value)
      };

      fetch(SCRIPT_URL, {
        method: "POST",
        body: JSON.stringify(payload),
        headers: {
          "Content-Type": "text/plain;charset=utf-8"
        }
      })
      .then(res => res.json())
      .then(data => {
        if (data.status === "success") {
          formWrap.classList.add("hidden");
          successWrap.classList.add("active");
        } else {
          alert("Error: " + data.message);
          btn.textContent = originalText;
          btn.disabled = false;
        }
      })
      .catch(error => {
        console.error("Error submitting lead:", error);
        alert("A network error occurred while submitting. Please try again.");
        btn.textContent = originalText;
        btn.disabled = false;
      });
    });
  }
});
