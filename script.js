const STORAGE_KEY = "personal-info-records";

const form = document.getElementById("personForm");
const statusMessage = document.getElementById("statusMessage");
const recordsList = document.getElementById("recordsList");
const recordCount = document.getElementById("recordCount");
const clearAllBtn = document.getElementById("clearAllBtn");

function getStoredRecords() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (error) {
    console.error("Unable to parse saved records:", error);
    return [];
  }
}

function saveRecords(records) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

function formatDate(value) {
  if (!value) {
    return "N/A";
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "N/A" : date.toLocaleDateString();
}

function createRecordMarkup(record, index) {
  const notes = record.notes ? `<br/>Notes: ${record.notes}` : "";

  return `
    <article class="record-item">
      <h3>${record.firstName} ${record.lastName}</h3>
      <p class="record-meta">
        DOB: ${formatDate(record.dob)}<br/>
        Gender: ${record.gender}<br/>
        Email: ${record.email}<br/>
        Phone: ${record.phone}<br/>
        Address: ${record.address}
        ${notes}
      </p>
      <div class="record-actions">
        <button class="delete-btn" data-index="${index}" type="button">Delete</button>
      </div>
    </article>
  `;
}

function renderRecords() {
  const records = getStoredRecords();
  recordCount.textContent = `${records.length} record(s)`;

  if (records.length === 0) {
    recordsList.innerHTML = '<p class="empty-state">No records yet. Submit the form to save one.</p>';
    return;
  }

  recordsList.innerHTML = records
    .map((record, index) => createRecordMarkup(record, index))
    .join("");
}

function showStatus(message, isError = false) {
  statusMessage.textContent = message;
  statusMessage.style.color = isError ? "#b83b5e" : "#0a6b6d";
}

function getFormData() {
  return {
    firstName: form.firstName.value.trim(),
    lastName: form.lastName.value.trim(),
    dob: form.dob.value,
    gender: form.gender.value,
    email: form.email.value.trim(),
    phone: form.phone.value.trim(),
    address: form.address.value.trim(),
    notes: form.notes.value.trim()
  };
}

function isValidRecord(record) {
  return (
    record.firstName &&
    record.lastName &&
    record.dob &&
    record.gender &&
    record.email &&
    record.phone &&
    record.address
  );
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const record = getFormData();

  if (!isValidRecord(record)) {
    showStatus("Please complete all required fields.", true);
    return;
  }

  const records = getStoredRecords();
  records.unshift(record);
  saveRecords(records);

  form.reset();
  showStatus("Personal information saved successfully.");
  renderRecords();
});

recordsList.addEventListener("click", (event) => {
  const target = event.target;

  if (!(target instanceof HTMLButtonElement) || !target.classList.contains("delete-btn")) {
    return;
  }

  const index = Number(target.dataset.index);
  const records = getStoredRecords();

  if (!Number.isInteger(index) || index < 0 || index >= records.length) {
    showStatus("Unable to delete record.", true);
    return;
  }

  records.splice(index, 1);
  saveRecords(records);
  showStatus("Record deleted.");
  renderRecords();
});

clearAllBtn.addEventListener("click", () => {
  const records = getStoredRecords();

  if (records.length === 0) {
    showStatus("No records to clear.", true);
    return;
  }

  const shouldClear = window.confirm("Delete all saved records?");
  if (!shouldClear) {
    return;
  }

  saveRecords([]);
  showStatus("All records cleared.");
  renderRecords();
});

renderRecords();
