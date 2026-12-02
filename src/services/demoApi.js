import { createInitialDemoDb, DEMO_ACCOUNTS } from "./demoSeed";

const STORAGE_KEY = "uniech_hms_demo_db_v2";
const TOKEN_PREFIX = "DEMO_TOKEN::";

export { DEMO_ACCOUNTS };

export const isDemoMode = () => {
  return import.meta.env.VITE_DEMO_MODE !== "false";
};

const readDb = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.users) && Array.isArray(parsed.patients)) {
        return parsed;
      }
    }
  } catch {
    // Fallback to fresh seed if corrupted
  }
  const fresh = createInitialDemoDb();
  saveDb(fresh);
  return fresh;
};

const saveDb = (db) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // Ignore quota overflow if huge image uploaded
  }
};

export const resetDemoDatabase = () => {
  const fresh = createInitialDemoDb();
  saveDb(fresh);
  return fresh;
};

const makeId = (prefix) =>
  `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;

const todayPrefix = () => {
  const d = new Date();
  const yy = String(d.getFullYear()).slice(-2);
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yy}${mm}${dd}`;
};

const fileToDataUrl = (file) =>
  new Promise((resolve, reject) => {
    if (!file) return resolve("");
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

const getAuthUser = (db, headers = {}) => {
  const authHeader = headers.Authorization || headers.authorization || "";
  const token = authHeader.replace(/^Bearer\s+/i, "").trim() || localStorage.getItem("LoginToken") || "";
  if (!token) return null;
  if (token.startsWith(TOKEN_PREFIX)) {
    const userId = token.slice(TOKEN_PREFIX.length);
    return db.users.find((u) => u._id === userId) || null;
  }
  return null;
};

const sanitizeUser = (u) => {
  if (!u) return null;
  const { password, ...rest } = u;
  return rest;
};

// Population helpers matching Mongoose services
const populatePatient = (db, patient) => {
  if (!patient) return null;
  const bedRaw = patient.bed ? db.beds.find((b) => b._id === patient.bed) : null;
  const bedCat = bedRaw ? db.bedCategories.find((c) => c._id === bedRaw.category) : null;
  const bed = bedRaw
    ? {
        _id: bedRaw._id,
        name: bedRaw.name,
        serialId: bedRaw.serialId,
        category: bedCat ? { _id: bedCat._id, name: bedCat.name, charge: bedCat.charge } : null,
      }
    : null;

  const patientTests = db.tests
    .filter((t) => t.patient === patient._id)
    .sort((a, b) => b.serialId - a.serialId)
    .map((t) => {
      const cat = db.subCategories.find((s) => s._id === t.category);
      return {
        _id: t._id,
        serialId: t.serialId,
        createdAt: t.createdAt,
        available: t.available,
        file_url: t.file_url,
        category: cat ? { _id: cat._id, name: cat.name, type: cat.type, nature: cat.nature } : { name: "Lab Test" },
      };
    });

  const patientInvoices = db.invoices
    .filter((inv) => inv.patient === patient._id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .map((inv) => ({
      _id: inv._id,
      serialId: inv.serialId,
      sub_total: inv.sub_total,
      grand_total: inv.grand_total,
      paidAmount: inv.paidAmount,
      dueAmount: inv.dueAmount,
      paymentCompleted: inv.dueAmount === 0,
      createdAt: inv.createdAt,
    }));

  const patientAppointments = db.appointments
    .filter((a) => a.patient === patient._id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .map((a) => {
      const doctor = db.users.find((u) => u._id === a.appointed_to);
      return {
        ...a,
        appointed_to: doctor
          ? {
              _id: doctor._id,
              firstName: doctor.firstName,
              lastName: doctor.lastName,
              specialty: doctor.specialty,
            }
          : null,
      };
    });

  return {
    ...patient,
    bed,
    tests: patientTests,
    invoices: patientInvoices,
    appointments: patientAppointments,
  };
};

const populateInvoice = (db, inv) => {
  if (!inv) return null;
  const patient = db.patients.find((p) => p._id === inv.patient);
  const createdBy = db.users.find((u) => u._id === inv.createdBy);
  const referredBy = inv.referredBy ? db.pcs.find((p) => p._id === inv.referredBy) : null;
  const appointedTo = inv.appointedTo ? db.users.find((u) => u._id === inv.appointedTo) : null;
  const bed = inv.bedding?.bed ? db.beds.find((b) => b._id === inv.bedding.bed) : null;
  const populatedTests = (inv.tests || [])
    .map((tid) => {
      const id = typeof tid === "string" ? tid : tid?._id;
      return db.subCategories.find((s) => s._id === id);
    })
    .filter(Boolean);

  return {
    ...inv,
    paymentCompleted: inv.dueAmount === 0,
    patient: patient
      ? { _id: patient._id, serialId: patient.serialId, name: patient.name, phone: patient.phone }
      : null,
    createdBy: createdBy ? sanitizeUser(createdBy) : null,
    referredBy: referredBy ? { _id: referredBy._id, name: referredBy.name, phone: referredBy.phone } : null,
    appointedTo: appointedTo
      ? { _id: appointedTo._id, firstName: appointedTo.firstName, lastName: appointedTo.lastName }
      : null,
    tests: populatedTests,
    bedding: {
      ...inv.bedding,
      bed: bed ? { _id: bed._id, name: bed.name } : null,
    },
  };
};

const populateTest = (db, test) => {
  if (!test) return null;
  const category = db.subCategories.find((s) => s._id === test.category);
  const patient = db.patients.find((p) => p._id === test.patient);
  const createdBy = db.users.find((u) => u._id === test.createdBy);
  const invoice = db.invoices.find((i) => i._id === test.invoiceId);
  const referredBy = invoice?.referredBy ? db.pcs.find((p) => p._id === invoice.referredBy) : null;

  return {
    ...test,
    category: category
      ? {
          _id: category._id,
          name: category.name,
          type: category.type,
          nature: category.nature,
          roomNo: category.roomNo,
        }
      : null,
    patient: patient
      ? {
          _id: patient._id,
          name: patient.name,
          age: patient.age,
          gender: patient.gender,
          serialId: patient.serialId,
          phone: patient.phone,
        }
      : null,
    createdBy: createdBy ? { firstName: createdBy.firstName, lastName: createdBy.lastName } : null,
    invoiceId: invoice
      ? {
          _id: invoice._id,
          serialId: invoice.serialId,
          dueAmount: invoice.dueAmount,
          referredBy: referredBy ? { _id: referredBy._id, name: referredBy.name } : null,
        }
      : null,
    results: (test.results || []).map((r) => {
      const tnId = typeof r.test === "string" ? r.test : r.test?._id;
      const tn = db.testNames.find((x) => x._id === tnId);
      return {
        _id: r._id,
        result: r.result,
        test: tn || { _id: tnId, name: "Parameter", normalValue: "-" },
      };
    }),
  };
};

const populateAppointment = (db, appt) => {
  if (!appt) return null;
  const patient = db.patients.find((p) => p._id === appt.patient);
  const doctor = db.users.find((u) => u._id === appt.appointed_to);
  const issuedBy = db.users.find((u) => u._id === appt.issuedBy);
  return {
    ...appt,
    patient: patient
      ? {
          _id: patient._id,
          name: patient.name,
          phone: patient.phone,
          serialId: patient.serialId,
          age: patient.age,
          gender: patient.gender,
          bloodGroup: patient.bloodGroup,
        }
      : null,
    appointed_to: doctor
      ? {
          _id: doctor._id,
          firstName: doctor.firstName,
          lastName: doctor.lastName,
          specialty: doctor.specialty,
          phone: doctor.phone,
        }
      : null,
    issuedBy: issuedBy
      ? { _id: issuedBy._id, firstName: issuedBy.firstName, lastName: issuedBy.lastName }
      : null,
  };
};

const populatePc = (db, pc) => {
  if (!pc) return null;
  const addedBy = db.users.find((u) => u._id === pc.addedBy);
  const populatedInvoices = (pc.invoices || [])
    .map((entry) => {
      const inv = db.invoices.find((i) => i._id === entry.invoice);
      if (!inv) return null;
      const patient = db.patients.find((p) => p._id === inv.patient);
      return {
        _id: entry._id,
        paid: entry.paid,
        invoice: {
          ...inv,
          patient: patient ? { _id: patient._id, name: patient.name, serialId: patient.serialId } : null,
        },
      };
    })
    .filter(Boolean);

  const totalCommission = populatedInvoices.reduce(
    (sum, item) => sum + (Number(item.invoice?.total_PC_Commission) || 0),
    0
  );
  const paidCommission = populatedInvoices
    .filter((i) => i.paid)
    .reduce((sum, item) => sum + (Number(item.invoice?.total_PC_Commission) || 0), 0);

  return {
    ...pc,
    addedBy: addedBy ? sanitizeUser(addedBy) : null,
    invoices: populatedInvoices,
    totalCommission,
    paidCommission,
    unpaidCommission: totalCommission - paidCommission,
  };
};

const applyFilterAndPagination = (items, queryParams, customFilterFn) => {
  const page = Math.max(1, parseInt(queryParams.get("page") || "1", 10));
  const limit = Math.max(1, parseInt(queryParams.get("limit") || "10", 10));
  const key = (queryParams.get("key") || "").trim();
  const value = (queryParams.get("value") || "").trim();

  let filtered = [...items];
  if (key && value) {
    if (customFilterFn) {
      filtered = customFilterFn(filtered, key, value);
    } else {
      const lower = value.toLowerCase();
      filtered = filtered.filter((item) => {
        const raw = item?.[key];
        if (lower === "true" || lower === "false") {
          return String(Boolean(raw)) === lower;
        }
        return String(raw ?? "").toLowerCase().includes(lower);
      });
    }
  }

  const total = filtered.length;
  const start = (page - 1) * limit;
  const data = filtered.slice(start, start + limit);
  return { data, total, page };
};

const toCsvBlob = (headers, rows) => {
  const escape = (val) => {
    const str = String(val ?? "");
    if (/[",\n]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
    return str;
  };
  const csv = [
    headers.map(escape).join(","),
    ...rows.map((r) => r.map(escape).join(",")),
  ].join("\n");
  return new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
};

const delay = (ms = 90) => new Promise((r) => setTimeout(r, ms));

export const handleDemoRequest = async (rawPath, options = {}) => {
  await delay(80);
  const db = readDb();
  const method = (options.method || "GET").toUpperCase();
  const urlObj = new URL(rawPath, "https://demo.local");
  const pathname = urlObj.pathname.replace(/^\/api\/v1/, "");
  const query = urlObj.searchParams;
  const headers = options.headers || {};
  const authUser = getAuthUser(db, headers);

  let body = {};
  if (options.body && !(options.body instanceof FormData)) {
    try {
      body = typeof options.body === "string" ? JSON.parse(options.body) : options.body;
    } catch {
      body = {};
    }
  }
  const formData = options.body instanceof FormData ? options.body : null;

  // ===================== AUTH & USERS =====================
  if (pathname === "/user/login" && method === "POST") {
    const email = (body.email || "").trim().toLowerCase();
    const password = body.password || "";
    const found = db.users.find(
      (u) =>
        u.email.toLowerCase() === email ||
        (u.legacyEmail && u.legacyEmail.toLowerCase() === email)
    );
    if (!found) {
      return { status: "fail", error: "No account found with this email. Use a Quick Demo Role below!" };
    }
    if (!body.isQuickDemo && found.password !== password && password !== "Demo@1234" && password !== "A@@a1234") {
      return { status: "fail", error: "Incorrect password. Try Demo@1234 or click a Quick Demo Role." };
    }
    return {
      status: "success",
      message: `Welcome back, ${found.firstName}!`,
      data: {
        user: sanitizeUser(found),
        token: `${TOKEN_PREFIX}${found._id}`,
      },
    };
  }

  if (pathname === "/user/user-info" && method === "GET") {
    if (!authUser) {
      return { status: "fail", error: "Session expired. Please log in." };
    }
    return { status: "success", data: sanitizeUser(authUser) };
  }

  if (pathname === "/user/signup" && method === "POST") {
    const { firstName, lastName, email, phone, role, password, specialty } = body;
    if (!firstName || !lastName || !email || !phone || !role || !password) {
      return { status: "fail", error: "Please fill in all required fields." };
    }
    if (db.users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      return { status: "fail", error: "An account with this email already exists." };
    }
    db.counters.userSeq += 1;
    const newUser = {
      _id: makeId("usr"),
      serialId: `${todayPrefix()}${String(db.counters.userSeq).padStart(5, "0")}`,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      role,
      specialty: specialty || (role === "doctor" ? "General Physician" : "Hospital Staff"),
      status: "active",
      password,
      imageURL: "",
      addedBy: authUser?._id || null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    db.users.unshift(newUser);
    saveDb(db);
    return { status: "success", message: `${firstName} ${lastName} registered successfully!`, data: sanitizeUser(newUser) };
  }

  if (pathname === "/user/update-password" && method === "POST") {
    if (!authUser) return { status: "fail", error: "Unauthorized" };
    const { password, newPassword } = body;
    if (!password || !newPassword) {
      return { status: "fail", error: "Both current and new password are required." };
    }
    const target = db.users.find((u) => u._id === authUser._id);
    if (target.password !== password && password !== "Demo@1234" && password !== "A@@a1234") {
      return { status: "fail", error: "Current password is incorrect (hint: Demo@1234 or A@@a1234)." };
    }
    target.password = newPassword;
    target.updatedAt = new Date().toISOString();
    saveDb(db);
    return { status: "success", message: "Password updated successfully!" };
  }

  if (pathname === "/user/upload-picture" && method === "POST") {
    if (!authUser) return { status: "fail", error: "Unauthorized" };
    const imageFile = formData?.get("image");
    if (!imageFile) return { status: "fail", error: "No image file provided." };
    const dataUrl = await fileToDataUrl(imageFile);
    const target = db.users.find((u) => u._id === authUser._id);
    target.imageURL = dataUrl;
    target.updatedAt = new Date().toISOString();
    saveDb(db);
    return { status: "success", message: "Profile picture updated!", data: { imageURL: dataUrl } };
  }

  if (pathname === "/user/all-user" && method === "GET") {
    const list = db.users.map(sanitizeUser);
    const paged = applyFilterAndPagination(list, query);
    return { status: "success", ...paged };
  }

  if (pathname === "/user/all-doctors" && method === "GET") {
    const list = db.users.filter((u) => u.role === "doctor").map(sanitizeUser);
    const paged = applyFilterAndPagination(list, query);
    return { status: "success", ...paged };
  }

  // ===================== DASHBOARD =====================
  if (pathname === "/dashboard" && method === "GET") {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recentPatients = db.patients
      .filter((p) => new Date(p.createdAt) >= sevenDaysAgo)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const doctors = db.users.filter((u) => u.role === "doctor");
    const availableDoctors = doctors.filter((d) => d.status === "active").length;
    const availableBeds = db.beds.filter((b) => b.status === true).length;
    const totalRevenue = db.invoices.reduce((sum, i) => sum + (Number(i.paidAmount) || 0), 0);
    const pendingDue = db.invoices.reduce((sum, i) => sum + (Number(i.dueAmount) || 0), 0);
    const totalExpenses = db.expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
    const pendingTests = db.tests.filter((t) => !t.available).length;
    const totalAppointments = db.appointments.length;
    const scheduleAppointments = [...db.appointments]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map((a) => populateAppointment(db, a));

    return {
      status: "success",
      message: "Dashboard data",
      data: {
        totalPatientsCount: db.patients.length,
        totalDoctorsCount: doctors.length,
        availableDoctorsCount: availableDoctors,
        newPatientsCount: recentPatients.length,
        newPatients: recentPatients.slice(0, 6),
        availableBeds,
        totalBeds: db.beds.length,
        totalRevenue,
        pendingDue,
        totalExpenses,
        pendingTests,
        totalAppointments,
        scheduleAppointments,
      },
    };
  }

  // ===================== PATIENTS =====================
  if (pathname === "/patient/all-patient" && method === "GET") {
    const sorted = [...db.patients].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const paged = applyFilterAndPagination(sorted, query);
    return { status: "success", ...paged };
  }

  if (pathname === "/patient/add-new-patient" && method === "POST") {
    const { name, phone, address, age, bloodGroup, gender, emergency_contact } = body;
    if (!name || !phone || !age || !gender) {
      return { status: "fail", error: "Name, phone, age, and gender are required." };
    }
    db.counters.patientSeq += 1;
    const now = new Date().toISOString();
    const newPatient = {
      _id: makeId("pat"),
      serialId: `${todayPrefix()}P${String(db.counters.patientSeq).padStart(5, "0")}`,
      name: name.trim(),
      phone: phone.trim(),
      address: (address || "").trim(),
      age: Number(age),
      bloodGroup: bloodGroup && bloodGroup !== "Blood Group" ? bloodGroup : "O+",
      gender: gender === "Other" ? "Others" : gender,
      emergency_contact: {
        name: emergency_contact?.name?.trim() || "Not specified",
        phone: emergency_contact?.phone?.trim() || phone.trim(),
        relation: emergency_contact?.relation?.trim() || "Family",
      },
      admitted: false,
      bed: null,
      invoices: [],
      tests: [],
      appointments: [],
      createdAt: now,
      updatedAt: now,
    };
    db.patients.unshift(newPatient);
    saveDb(db);
    return { status: "success", message: "Patient registered successfully!", data: newPatient };
  }

  const patientQrMatch = pathname.match(/^\/patient\/qr\/([^/]+)$/);
  if (patientQrMatch && method === "GET") {
    const p = db.patients.find((x) => x._id === patientQrMatch[1]);
    if (!p) return { status: "fail", error: "Patient record not found." };
    return { status: "success", data: populatePatient(db, p) };
  }

  const patientIdMatch = pathname.match(/^\/patient\/([^/]+)$/);
  if (patientIdMatch) {
    const id = patientIdMatch[1];
    if (method === "GET") {
      const p = db.patients.find((x) => x._id === id);
      if (!p) return { status: "fail", error: "Patient record not found." };
      return { status: "success", data: populatePatient(db, p) };
    }
    if (method === "DELETE") {
      const idx = db.patients.findIndex((x) => x._id === id);
      if (idx === -1) return { status: "fail", error: "Patient not found." };
      // Release any assigned bed
      db.beds.forEach((b) => {
        if (b.patient === id) {
          b.patient = null;
          b.status = true;
        }
      });
      db.patients.splice(idx, 1);
      saveDb(db);
      return { status: "success", message: "Patient deleted successfully." };
    }
  }

  // ===================== APPOINTMENTS =====================
  if (pathname === "/appointment/all-appointments" && method === "GET") {
    const populated = [...db.appointments]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map((a) => populateAppointment(db, a));
    const paged = applyFilterAndPagination(populated, query, (list, key, val) => {
      const lower = val.toLowerCase();
      return list.filter((a) => {
        if (key === "patientName") return (a.patient?.name || "").toLowerCase().includes(lower);
        return String(a[key] ?? "").toLowerCase().includes(lower);
      });
    });
    return { status: "success", ...paged };
  }

  if (pathname === "/appointment/my-appointments" && method === "GET") {
    const filtered = db.appointments
      .filter((a) => (authUser?.role === "doctor" ? a.appointed_to === authUser._id : true))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map((a) => populateAppointment(db, a));
    const paged = applyFilterAndPagination(filtered, query);
    return { status: "success", ...paged };
  }

  const addApptMatch = pathname.match(/^\/appointment\/add-appointment\/([^/]+)$/);
  if (addApptMatch && method === "POST") {
    const patientId = addApptMatch[1];
    const patient = db.patients.find((p) => p._id === patientId);
    if (!patient) return { status: "fail", error: "Patient not found." };
    const { reason, appointed_to, paymentCompleted, amount } = body;
    if (!reason || !appointed_to || !amount) {
      return { status: "fail", error: "Please fill reason, doctor, and consultation fee." };
    }
    db.counters.apptSeq += 1;
    const now = new Date().toISOString();
    const newAppt = {
      _id: makeId("appt"),
      serialId: `${todayPrefix()}APPT${String(db.counters.apptSeq).padStart(5, "0")}`,
      patient: patientId,
      reason: reason.trim(),
      issuedBy: authUser?._id || "usr_superadmin",
      appointed_to,
      amount: Number(amount),
      paymentCompleted: paymentCompleted === true || paymentCompleted === "true",
      diagnosis: [],
      tests: [],
      medicines: [],
      followUp: null,
      createdAt: now,
      updatedAt: now,
    };
    db.appointments.unshift(newAppt);
    patient.appointments = [newAppt._id, ...(patient.appointments || [])];
    saveDb(db);
    return { status: "success", message: "Appointment booked successfully!", data: populateAppointment(db, newAppt) };
  }

  const apptIdMatch = pathname.match(/^\/appointment\/([^/]+)$/);
  if (apptIdMatch) {
    const id = apptIdMatch[1];
    const appt = db.appointments.find((a) => a._id === id);
    if (method === "GET") {
      if (!appt) return { status: "fail", error: "Appointment not found." };
      return { status: "success", data: populateAppointment(db, appt) };
    }
    if (method === "POST" || method === "PATCH") {
      if (!appt) return { status: "fail", error: "Appointment not found." };
      if (body.diagnosis !== undefined) appt.diagnosis = body.diagnosis;
      if (body.tests !== undefined) appt.tests = body.tests;
      if (body.medicines !== undefined) appt.medicines = body.medicines;
      if (body.followUp !== undefined) appt.followUp = body.followUp || null;
      if (body.paymentCompleted !== undefined) appt.paymentCompleted = Boolean(body.paymentCompleted);
      appt.updatedAt = new Date().toISOString();
      saveDb(db);
      return { status: "success", message: "Prescription saved successfully!", data: populateAppointment(db, appt) };
    }
    if (method === "DELETE") {
      const idx = db.appointments.findIndex((a) => a._id === id);
      if (idx === -1) return { status: "fail", error: "Appointment not found." };
      const removed = db.appointments.splice(idx, 1)[0];
      const patient = db.patients.find((p) => p._id === removed.patient);
      if (patient) {
        patient.appointments = (patient.appointments || []).filter((aid) => aid !== id);
      }
      saveDb(db);
      return { status: "success", message: "Appointment deleted." };
    }
  }

  // ===================== BEDS & BED CATEGORIES =====================
  if (pathname === "/bed/category" && method === "GET") {
    return { status: "success", total: db.bedCategories.length, data: db.bedCategories };
  }

  if (pathname === "/bed/category/create" && method === "POST") {
    const { name, charge, description } = body;
    if (!name || !charge) return { status: "fail", error: "Category name and daily charge are required." };
    const item = { _id: makeId("bedcat"), name: name.trim(), charge: Number(charge), description: (description || "").trim() };
    db.bedCategories.unshift(item);
    saveDb(db);
    return { status: "success", message: "Bed category created!", data: item };
  }

  const bedCatIdMatch = pathname.match(/^\/bed\/category\/([^/]+)$/);
  if (bedCatIdMatch) {
    const id = bedCatIdMatch[1];
    const cat = db.bedCategories.find((c) => c._id === id);
    if (method === "GET") {
      if (!cat) return { status: "fail", error: "Bed category not found." };
      return { status: "success", data: cat };
    }
    if (method === "PATCH") {
      if (!cat) return { status: "fail", error: "Bed category not found." };
      if (body.name) cat.name = body.name.trim();
      if (body.charge !== undefined && body.charge !== "") cat.charge = Number(body.charge);
      if (body.description !== undefined) cat.description = body.description.trim();
      saveDb(db);
      return { status: "success", message: "Bed category updated!", data: cat };
    }
    if (method === "DELETE") {
      const idx = db.bedCategories.findIndex((c) => c._id === id);
      if (idx === -1) return { status: "fail", error: "Bed category not found." };
      db.bedCategories.splice(idx, 1);
      saveDb(db);
      return { status: "success", message: "Bed category deleted." };
    }
  }

  if (pathname === "/bed/available" && method === "GET") {
    const avail = db.beds
      .filter((b) => b.status === true)
      .map((b) => ({
        ...b,
        category: db.bedCategories.find((c) => c._id === b.category) || null,
      }));
    return { status: "success", total: avail.length, data: avail };
  }

  if (pathname === "/bed/create" && method === "POST") {
    const { name, category, description } = body;
    if (!name || !category || category === "Select") {
      return { status: "fail", error: "Bed name and category are required." };
    }
    db.counters.bed += 1;
    const now = new Date().toISOString();
    const newBed = {
      _id: makeId("bed"),
      serialId: db.counters.bed,
      name: name.trim(),
      category,
      description: (description || "").trim(),
      status: true,
      patient: null,
      createdAt: now,
      updatedAt: now,
    };
    db.beds.unshift(newBed);
    saveDb(db);
    return { status: "success", message: "Bed created successfully!", data: newBed };
  }

  const bedAssignMatch = pathname.match(/^\/bed\/assign\/([^/]+)$/);
  if (bedAssignMatch && method === "PATCH") {
    const bed = db.beds.find((b) => b._id === bedAssignMatch[1]);
    const patient = db.patients.find((p) => p._id === body.patient);
    if (!bed || !patient) return { status: "fail", error: "Invalid bed or patient selected." };
    if (!bed.status) return { status: "fail", error: "This bed is already occupied." };
    bed.status = false;
    bed.patient = patient._id;
    bed.updatedAt = new Date().toISOString();
    patient.admitted = true;
    patient.bed = bed._id;
    patient.updatedAt = new Date().toISOString();
    saveDb(db);
    return { status: "success", message: `${patient.name} admitted to ${bed.name}!` };
  }

  const bedUnassignMatch = pathname.match(/^\/bed\/unassign\/([^/]+)$/);
  if (bedUnassignMatch && method === "PATCH") {
    const bedIdParam = bedUnassignMatch[1];
    const bed = db.beds.find((b) => b._id === bedIdParam || b.patient === body.patient);
    const patient = db.patients.find((p) => p._id === body.patient || p.bed === bed?._id);
    if (bed) {
      bed.status = true;
      bed.patient = null;
      bed.updatedAt = new Date().toISOString();
    }
    if (patient) {
      patient.admitted = false;
      patient.bed = null;
      patient.updatedAt = new Date().toISOString();
    }
    saveDb(db);
    return { status: "success", message: "Patient discharged and bed released!" };
  }

  if (pathname === "/bed" && method === "GET") {
    const list = db.beds.map((b) => ({
      ...b,
      category: db.bedCategories.find((c) => c._id === b.category) || null,
      patient: b.patient ? db.patients.find((p) => p._id === b.patient) || null : null,
    }));
    const paged = applyFilterAndPagination(list, query);
    return { status: "success", ...paged };
  }

  const bedIdMatch = pathname.match(/^\/bed\/([^/]+)$/);
  if (bedIdMatch) {
    const id = bedIdMatch[1];
    const bed = db.beds.find((b) => b._id === id);
    if (method === "GET") {
      if (!bed) return { status: "fail", error: "Bed not found." };
      return {
        status: "success",
        data: {
          ...bed,
          category: db.bedCategories.find((c) => c._id === bed.category) || null,
          patient: bed.patient ? db.patients.find((p) => p._id === bed.patient) || null : null,
        },
      };
    }
    if (method === "PATCH") {
      if (!bed) return { status: "fail", error: "Bed not found." };
      if (body.name) bed.name = body.name.trim();
      if (body.description !== undefined) bed.description = body.description.trim();
      if (body.category) bed.category = body.category;
      bed.updatedAt = new Date().toISOString();
      saveDb(db);
      return { status: "success", message: "Bed updated successfully!" };
    }
    if (method === "DELETE") {
      const idx = db.beds.findIndex((b) => b._id === id);
      if (idx === -1) return { status: "fail", error: "Bed not found." };
      const removed = db.beds.splice(idx, 1)[0];
      if (removed.patient) {
        const p = db.patients.find((x) => x._id === removed.patient);
        if (p) {
          p.admitted = false;
          p.bed = null;
        }
      }
      saveDb(db);
      return { status: "success", message: "Bed deleted successfully." };
    }
  }

  // ===================== TEST CATEGORIES / SUBCATEGORIES / TEST NAMES =====================
  if (pathname === "/category/all" && method === "GET") {
    const populated = db.mainCategories.map((mc) => ({
      ...mc,
      subCategories: db.subCategories.filter((sc) => sc.mainCategory === mc._id),
    }));
    return { status: "success", total: populated.length, data: populated };
  }

  if (pathname === "/category/create" && method === "POST") {
    const { name, description } = body;
    if (!name) return { status: "fail", error: "Category name is required." };
    const item = { _id: makeId("mcat"), name: name.trim(), description: (description || "").trim(), subCategories: [] };
    db.mainCategories.push(item);
    saveDb(db);
    return { status: "success", message: "Test category created!", data: item };
  }

  const catIdMatch = pathname.match(/^\/category\/([^/]+)$/);
  if (catIdMatch) {
    const id = catIdMatch[1];
    const cat = db.mainCategories.find((c) => c._id === id);
    if (method === "GET") {
      if (!cat) return { status: "fail", error: "Category not found." };
      return {
        status: "success",
        data: {
          ...cat,
          subCategories: db.subCategories.filter((sc) => sc.mainCategory === cat._id),
        },
      };
    }
    if (method === "PATCH") {
      if (!cat) return { status: "fail", error: "Category not found." };
      if (body.name) cat.name = body.name.trim();
      if (body.description !== undefined) cat.description = body.description.trim();
      saveDb(db);
      return { status: "success", message: "Category updated successfully!" };
    }
    if (method === "DELETE") {
      const idx = db.mainCategories.findIndex((c) => c._id === id);
      if (idx === -1) return { status: "fail", error: "Category not found." };
      db.mainCategories.splice(idx, 1);
      saveDb(db);
      return { status: "success", message: "Category deleted successfully." };
    }
  }

  if (pathname === "/sub_category/create" && method === "POST") {
    const { name, description, mainCategory, charge, pcRate, type, nature, roomNo } = body;
    if (!name || !mainCategory || !charge || !type || type === "Select" || !nature) {
      return { status: "fail", error: "Please complete all required sub-category fields." };
    }
    const sc = {
      _id: makeId("scat"),
      name: name.trim(),
      description: (description || "").trim(),
      mainCategory,
      charge: Number(charge),
      pcRate: Number(pcRate || 0),
      type,
      nature: nature.trim(),
      roomNo: roomNo || "Lab-101",
      tests: [],
    };
    db.subCategories.push(sc);
    const parent = db.mainCategories.find((m) => m._id === mainCategory);
    if (parent) parent.subCategories.push(sc._id);
    saveDb(db);
    return { status: "success", message: "Sub-category created!", data: sc };
  }

  const subCatIdMatch = pathname.match(/^\/sub_category\/([^/]+)$/);
  if (subCatIdMatch) {
    const id = subCatIdMatch[1];
    const sc = db.subCategories.find((s) => s._id === id);
    if (method === "GET") {
      if (!sc) return { status: "fail", error: "Sub-category not found." };
      return {
        status: "success",
        data: {
          ...sc,
          mainCategory: db.mainCategories.find((m) => m._id === sc.mainCategory) || null,
          tests: db.testNames.filter((tn) => tn.subCategory === sc._id),
        },
      };
    }
    if (method === "PATCH") {
      if (!sc) return { status: "fail", error: "Sub-category not found." };
      if (body.name) sc.name = body.name.trim();
      if (body.description !== undefined) sc.description = body.description.trim();
      if (body.charge !== undefined && body.charge !== "") sc.charge = Number(body.charge);
      if (body.pcRate !== undefined && body.pcRate !== "") sc.pcRate = Number(body.pcRate);
      if (body.nature) sc.nature = body.nature.trim();
      saveDb(db);
      return { status: "success", message: "Sub-category updated!" };
    }
    if (method === "DELETE") {
      const idx = db.subCategories.findIndex((s) => s._id === id);
      if (idx === -1) return { status: "fail", error: "Sub-category not found." };
      db.subCategories.splice(idx, 1);
      saveDb(db);
      return { status: "success", message: "Sub-category deleted." };
    }
  }

  if (pathname === "/test_name/create" && method === "POST") {
    const { name, normalValue, subCategory } = body;
    if (!name || !subCategory) return { status: "fail", error: "Parameter name is required." };
    const tn = {
      _id: makeId("tn"),
      name: name.trim(),
      normalValue: (normalValue || "").trim(),
      subCategory,
    };
    db.testNames.push(tn);
    const parent = db.subCategories.find((s) => s._id === subCategory);
    if (parent) parent.tests.push(tn._id);
    saveDb(db);
    return { status: "success", message: "Test parameter added!", data: tn };
  }

  const testNameIdMatch = pathname.match(/^\/test_name\/([^/]+)$/);
  if (testNameIdMatch) {
    const id = testNameIdMatch[1];
    const tn = db.testNames.find((x) => x._id === id);
    if (method === "GET") {
      if (!tn) return { status: "fail", error: "Test parameter not found." };
      return {
        status: "success",
        data: {
          ...tn,
          subCategory: db.subCategories.find((s) => s._id === tn.subCategory) || null,
        },
      };
    }
    if (method === "PATCH") {
      if (!tn) return { status: "fail", error: "Test parameter not found." };
      if (body.name) tn.name = body.name.trim();
      if (body.normalValue !== undefined) tn.normalValue = body.normalValue.trim();
      saveDb(db);
      return { status: "success", message: "Test parameter updated!" };
    }
    if (method === "DELETE") {
      const idx = db.testNames.findIndex((x) => x._id === id);
      if (idx === -1) return { status: "fail", error: "Test parameter not found." };
      db.testNames.splice(idx, 1);
      saveDb(db);
      return { status: "success", message: "Test parameter deleted." };
    }
  }

  // ===================== LAB TESTS =====================
  if (pathname === "/test/all" && method === "GET") {
    const populated = [...db.tests]
      .sort((a, b) => b.serialId - a.serialId)
      .map((t) => populateTest(db, t));
    const paged = applyFilterAndPagination(populated, query, (list, key, val) => {
      const lower = val.toLowerCase();
      return list.filter((t) => {
        if (key === "available") return String(Boolean(t.available)) === lower;
        if (key === "patientName") return (t.patient?.name || "").toLowerCase().includes(lower);
        if (key === "testName") return (t.category?.name || "").toLowerCase().includes(lower);
        return String(t[key] ?? "").toLowerCase().includes(lower);
      });
    });
    return { status: "success", ...paged };
  }

  const testUploadMatch = pathname.match(/^\/test\/upload\/([^/]+)$/);
  if (testUploadMatch && method === "POST") {
    const test = db.tests.find((t) => t._id === testUploadMatch[1]);
    if (!test) return { status: "fail", error: "Test not found." };
    const pdfFile = formData?.get("pdf");
    if (!pdfFile) return { status: "fail", error: "Please choose a PDF file." };
    const dataUrl = await fileToDataUrl(pdfFile);
    test.file_url = dataUrl;
    test.available = true;
    test.updatedAt = new Date().toISOString();
    saveDb(db);
    return { status: "success", message: "Report PDF uploaded successfully!", imageUrl: dataUrl };
  }

  const testImgMatch = pathname.match(/^\/test\/upload-image\/([^/]+)$/);
  if (testImgMatch && method === "POST") {
    const test = db.tests.find((t) => t._id === testImgMatch[1]);
    if (!test) return { status: "fail", error: "Test not found." };
    const imgFile = formData?.get("image");
    const remarks = formData?.get("remarks");
    if (imgFile && imgFile instanceof File) {
      test.image_url = await fileToDataUrl(imgFile);
    }
    if (remarks !== null && remarks !== undefined) {
      test.remarks = String(remarks);
    }
    test.available = true;
    test.updatedAt = new Date().toISOString();
    saveDb(db);
    return { status: "success", message: "Diagnostic report updated successfully!" };
  }

  const testIdMatch = pathname.match(/^\/test\/([^/]+)$/);
  if (testIdMatch) {
    const id = testIdMatch[1];
    const test = db.tests.find((t) => t._id === id);
    if (method === "GET") {
      if (!test) return { status: "fail", error: "Test record not found." };
      return { status: "success", data: populateTest(db, test) };
    }
    if (method === "PATCH") {
      if (!test) return { status: "fail", error: "Test record not found." };
      if (Array.isArray(body.results)) {
        body.results.forEach((r) => {
          const slot = test.results.find((item) => item._id === r.testId);
          if (slot) slot.result = r.value;
        });
      }
      test.available = true;
      test.updatedAt = new Date().toISOString();
      saveDb(db);
      return { status: "success", message: "Test results published successfully!" };
    }
    if (method === "DELETE") {
      const idx = db.tests.findIndex((t) => t._id === id);
      if (idx === -1) return { status: "fail", error: "Test not found." };
      const removed = db.tests.splice(idx, 1)[0];
      const patient = db.patients.find((p) => p._id === removed.patient);
      if (patient) {
        patient.tests = (patient.tests || []).filter((tid) => tid !== id);
      }
      saveDb(db);
      return { status: "success", message: `Test #${removed.serialId} deleted.` };
    }
  }

  // ===================== INVOICES =====================
  if (pathname === "/invoice/monthly-invoices" && method === "GET") {
    const rows = db.invoices.map((inv) => {
      const p = populateInvoice(db, inv);
      return [
        p.serialId,
        p.patient?.name || "N/A",
        (p.tests || []).map((t) => t.name).join("; ") || "Charges Only",
        p.sub_total,
        p.discount,
        `${p.VAT?.vatPercentage || 0}%`,
        p.grand_total,
        p.paidAmount,
        p.dueAmount,
        p.dueAmount === 0 ? "Paid" : "Due",
        new Date(p.createdAt).toLocaleDateString("en-US"),
        `${p.createdBy?.firstName || ""} ${p.createdBy?.lastName || ""}`.trim(),
      ];
    });
    return {
      __isBlob: true,
      blob: toCsvBlob(
        [
          "Invoice No",
          "Patient Name",
          "Tests",
          "Sub-Total (BDT)",
          "Discount (BDT)",
          "VAT",
          "Grand Total (BDT)",
          "Paid (BDT)",
          "Due (BDT)",
          "Status",
          "Date",
          "Created By",
        ],
        rows
      ),
    };
  }

  if (pathname === "/invoice/all-invoices" && method === "GET") {
    const populated = [...db.invoices]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map((i) => populateInvoice(db, i));
    const paged = applyFilterAndPagination(populated, query, (list, key, val) => {
      const lower = val.toLowerCase();
      return list.filter((inv) => {
        if (key === "paymentCompleted") {
          return String(inv.dueAmount === 0) === lower;
        }
        if (key === "patientName") {
          return (inv.patient?.name || "").toLowerCase().includes(lower);
        }
        return String(inv[key] ?? "").toLowerCase().includes(lower);
      });
    });
    return { status: "success", ...paged };
  }

  const createInvMatch = pathname.match(/^\/invoice\/create\/([^/]+)$/);
  if (createInvMatch && method === "POST") {
    const patientId = createInvMatch[1];
    const patient = db.patients.find((p) => p._id === patientId);
    if (!patient) return { status: "fail", error: "Patient not found." };
    if (!body.sub_total || Number(body.sub_total) <= 0) {
      return { status: "fail", error: "Please add at least one test or charge before submitting." };
    }

    db.counters.invoiceSeq += 1;
    const now = new Date().toISOString();
    const testObjects = Array.isArray(body.tests) ? body.tests : [];
    const testSubCatIds = testObjects.map((t) => (typeof t === "string" ? t : t._id));
    const grandTotal = Math.max(0, Number(body.grand_total) || 0);
    const paidAmount = Math.min(grandTotal, Math.max(0, Number(body.paidAmount) || 0));
    const dueAmount = Math.max(0, grandTotal - paidAmount);

    const newInvoice = {
      _id: makeId("inv"),
      serialId: `${todayPrefix()}INV${String(db.counters.invoiceSeq).padStart(5, "0")}`,
      patient: patientId,
      tests: testSubCatIds,
      bedding: {
        bed: body.bedding?.bed || null,
        charge: Number(body.bedding?.charge) || 0,
        days: Number(body.bedding?.days) || 0,
      },
      medicineCharge: Number(body.medicineCharge) || 0,
      serviceCharge: Number(body.serviceCharge) || 0,
      otherCharges: (body.otherCharges || [])
        .filter((c) => c.name && Number(c.amount) > 0)
        .map((c) => ({ _id: makeId("oc"), name: c.name, amount: Number(c.amount) })),
      sub_total: Number(body.sub_total) || 0,
      discount: Number(body.discount) || 0,
      VAT: {
        vatPercentage: Number(body.VAT?.vatPercentage) || 0,
        vatAmount: Number(body.VAT?.vatAmount) || 0,
      },
      paidAmount,
      dueAmount,
      referredBy: body.referredBy || null,
      appointedTo: body.appointedTo || null,
      total_PC_Commission: Number(body.total_PC_Commission) || 0,
      grand_total: grandTotal,
      createdBy: authUser?._id || "usr_superadmin",
      createdAt: now,
      updatedAt: now,
    };

    db.invoices.unshift(newInvoice);

    // Auto-create Lab Tests for each billed test subcategory
    const createdTestIds = [];
    testSubCatIds.forEach((scId) => {
      const sc = db.subCategories.find((s) => s._id === scId);
      if (!sc) return;
      db.counters.test += 1;
      const results =
        sc.type === "main"
          ? db.testNames
              .filter((tn) => tn.subCategory === sc._id)
              .map((tn) => ({ _id: makeId("res"), test: tn._id, result: "" }))
          : [];
      const newTest = {
        _id: makeId("tst"),
        serialId: db.counters.test,
        category: sc._id,
        patient: patientId,
        invoiceId: newInvoice._id,
        createdBy: authUser?._id || "usr_superadmin",
        available: false,
        file_url: "",
        image_url: "",
        remarks: "",
        results,
        createdAt: now,
        updatedAt: now,
      };
      db.tests.unshift(newTest);
      createdTestIds.push(newTest._id);
    });

    // Link invoice to Referral Partner (PC)
    if (newInvoice.referredBy) {
      const pc = db.pcs.find((p) => p._id === newInvoice.referredBy);
      if (pc) {
        pc.invoices = [{ _id: makeId("pci"), invoice: newInvoice._id, paid: false }, ...(pc.invoices || [])];
      }
    }

    // Link tests & invoice to Patient
    patient.invoices = [newInvoice._id, ...(patient.invoices || [])];
    patient.tests = [...createdTestIds, ...(patient.tests || [])];
    saveDb(db);

    return { status: "success", message: "Invoice generated & lab orders created!", data: populateInvoice(db, newInvoice) };
  }

  const invStatusMatch = pathname.match(/^\/invoice\/status\/([^/]+)$/);
  if (invStatusMatch && method === "POST") {
    const inv = db.invoices.find((i) => i._id === invStatusMatch[1]);
    if (!inv) return { status: "fail", error: "Invoice not found." };
    const pay = Number(body.paidAmount);
    if (!pay || pay <= 0) return { status: "fail", error: "Please enter a valid positive payment amount." };
    if (pay > inv.dueAmount) {
      return { status: "fail", error: "Paid amount cannot be greater than the due amount." };
    }
    inv.paidAmount += pay;
    inv.dueAmount -= pay;
    inv.updatedAt = new Date().toISOString();
    saveDb(db);
    return { status: "success", message: `Payment of ${pay}৳ recorded successfully!`, data: populateInvoice(db, inv) };
  }

  const invIdMatch = pathname.match(/^\/invoice\/([^/]+)$/);
  if (invIdMatch) {
    const id = invIdMatch[1];
    if (method === "GET") {
      const inv = db.invoices.find((i) => i._id === id);
      if (!inv) return { status: "fail", error: "Invoice not found." };
      return { status: "success", data: populateInvoice(db, inv) };
    }
    if (method === "DELETE") {
      const idx = db.invoices.findIndex((i) => i._id === id);
      if (idx === -1) return { status: "fail", error: "Invoice not found." };
      const removed = db.invoices.splice(idx, 1)[0];
      const patient = db.patients.find((p) => p._id === removed.patient);
      if (patient) {
        patient.invoices = (patient.invoices || []).filter((iid) => iid !== id);
      }
      db.pcs.forEach((pc) => {
        pc.invoices = (pc.invoices || []).filter((entry) => entry.invoice !== id);
      });
      saveDb(db);
      return { status: "success", message: "Invoice deleted successfully." };
    }
  }

  // ===================== EXPENSES & EXPENSE CATEGORIES =====================
  if (pathname === "/expense/monthly-expense" && method === "GET") {
    const rows = db.expenses.map((e) => {
      const cat = db.expenseCategories.find((c) => c._id === e.category);
      return [
        e.serialId,
        cat?.name || "General",
        e.amount,
        e.description || "",
        new Date(e.createdAt).toLocaleDateString("en-US"),
      ];
    });
    return {
      __isBlob: true,
      blob: toCsvBlob(["Serial ID", "Category", "Amount (BDT)", "Description", "Date"], rows),
    };
  }

  if (pathname === "/expense/income-statement" && method === "GET") {
    const totalIncome = db.invoices.reduce((sum, i) => sum + (Number(i.paidAmount) || 0), 0);
    const totalExpenses = db.expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
    const rows = [
      ...db.expenses.map((e) => {
        const cat = db.expenseCategories.find((c) => c._id === e.category);
        return [cat?.name || "Expense", e.description || "", e.amount];
      }),
      ["", "", ""],
      ["Total Collected Revenue", "Paid Invoices", totalIncome],
      ["Total Operating Expenses", "All Categories", totalExpenses],
      ["Net Operating Income", "Revenue - Expenses", totalIncome - totalExpenses],
    ];
    return {
      __isBlob: true,
      blob: toCsvBlob(["Category", "Description", "Amount (BDT)"], rows),
    };
  }

  if (pathname === "/expense/category/all" && method === "GET") {
    const paged = applyFilterAndPagination(db.expenseCategories, query);
    return { status: "success", ...paged };
  }

  if (pathname === "/expense/category/create" && method === "POST") {
    const { name, description } = body;
    if (!name) return { status: "fail", error: "Category name is required." };
    const item = { _id: makeId("ecat"), name: name.trim(), description: (description || "").trim() };
    db.expenseCategories.unshift(item);
    saveDb(db);
    return { status: "success", message: "Expense category created!", data: item };
  }

  const expCatIdMatch = pathname.match(/^\/expense\/category\/([^/]+)$/);
  if (expCatIdMatch) {
    const id = expCatIdMatch[1];
    const cat = db.expenseCategories.find((c) => c._id === id);
    if (method === "GET") {
      if (!cat) return { status: "fail", error: "Expense category not found." };
      return { status: "success", data: cat };
    }
    if (method === "POST" || method === "PATCH") {
      if (!cat) return { status: "fail", error: "Expense category not found." };
      if (body.name) cat.name = body.name.trim();
      if (body.description !== undefined) cat.description = body.description.trim();
      saveDb(db);
      return { status: "success", message: "Expense category updated!" };
    }
    if (method === "DELETE") {
      const idx = db.expenseCategories.findIndex((c) => c._id === id);
      if (idx === -1) return { status: "fail", error: "Expense category not found." };
      db.expenseCategories.splice(idx, 1);
      saveDb(db);
      return { status: "success", message: "Expense category deleted." };
    }
  }

  if (pathname === "/expense/all" && method === "GET") {
    const list = [...db.expenses]
      .sort((a, b) => b.serialId - a.serialId)
      .map((e) => ({
        ...e,
        category: db.expenseCategories.find((c) => c._id === e.category) || { name: "General" },
      }));
    const paged = applyFilterAndPagination(list, query, (items, key, val) => {
      const lower = val.toLowerCase();
      return items.filter((e) => {
        if (key === "category") return (e.category?.name || "").toLowerCase().includes(lower);
        return String(e[key] ?? "").toLowerCase().includes(lower);
      });
    });
    return { status: "success", ...paged };
  }

  if (pathname === "/expense/create" && method === "POST") {
    const { category, amount, description } = body;
    if (!category || category === "Select" || !amount) {
      return { status: "fail", error: "Category and amount are required." };
    }
    db.counters.expense += 1;
    const now = new Date().toISOString();
    const exp = {
      _id: makeId("exp"),
      serialId: db.counters.expense,
      category,
      amount: Number(amount),
      description: (description || "").trim(),
      createdAt: now,
      updatedAt: now,
    };
    db.expenses.unshift(exp);
    saveDb(db);
    return { status: "success", message: "Expense recorded successfully!", data: exp };
  }

  const expIdMatch = pathname.match(/^\/expense\/([^/]+)$/);
  if (expIdMatch) {
    const id = expIdMatch[1];
    const exp = db.expenses.find((e) => e._id === id);
    if (method === "GET") {
      if (!exp) return { status: "fail", error: "Expense not found." };
      return {
        status: "success",
        data: { ...exp, category: db.expenseCategories.find((c) => c._id === exp.category) || null },
      };
    }
    if (method === "POST" || method === "PATCH") {
      if (!exp) return { status: "fail", error: "Expense not found." };
      if (body.amount !== undefined && body.amount !== "") exp.amount = Number(body.amount);
      if (body.description !== undefined) exp.description = body.description.trim();
      exp.updatedAt = new Date().toISOString();
      saveDb(db);
      return { status: "success", message: "Expense updated successfully!" };
    }
    if (method === "DELETE") {
      const idx = db.expenses.findIndex((e) => e._id === id);
      if (idx === -1) return { status: "fail", error: "Expense not found." };
      db.expenses.splice(idx, 1);
      saveDb(db);
      return { status: "success", message: "Expense deleted successfully." };
    }
  }

  // ===================== PC (REFERRAL PARTNERS) =====================
  if (pathname === "/pc/all" && method === "GET") {
    const list = [...db.pcs].sort((a, b) => b.serialId - a.serialId).map((p) => populatePc(db, p));
    const paged = applyFilterAndPagination(list, query);
    return { status: "success", ...paged };
  }

  if (pathname === "/pc/register" && method === "POST") {
    const { name, phone, location, organization } = body;
    if (!name || !phone || !location) {
      return { status: "fail", error: "Name, phone, and location are required." };
    }
    db.counters.pc += 1;
    const now = new Date().toISOString();
    const pc = {
      _id: makeId("pc"),
      serialId: db.counters.pc,
      name: name.trim(),
      phone: phone.trim(),
      location: location.trim(),
      organization: (organization || "").trim(),
      addedBy: authUser?._id || "usr_superadmin",
      invoices: [],
      createdAt: now,
      updatedAt: now,
    };
    db.pcs.unshift(pc);
    saveDb(db);
    return { status: "success", message: "Referral partner (PC) registered!", data: pc };
  }

  const pcCommissionMatch = pathname.match(/^\/pc\/([^/]+)\/commission\/([^/]+)$/);
  if (pcCommissionMatch && method === "PATCH") {
    const pc = db.pcs.find((p) => p._id === pcCommissionMatch[1]);
    const entry = pc?.invoices?.find((i) => i._id === pcCommissionMatch[2]);
    if (!entry) return { status: "fail", error: "Commission record not found." };
    entry.paid = !entry.paid;
    saveDb(db);
    return {
      status: "success",
      message: entry.paid ? "Commission marked as Paid!" : "Commission marked as Unpaid.",
    };
  }

  const pcIdMatch = pathname.match(/^\/pc\/([^/]+)$/);
  if (pcIdMatch) {
    const id = pcIdMatch[1];
    const pc = db.pcs.find((p) => p._id === id);
    if (method === "GET") {
      if (!pc) return { status: "fail", error: "PC partner not found." };
      return { status: "success", data: populatePc(db, pc) };
    }
    if (method === "PATCH") {
      if (!pc) return { status: "fail", error: "PC partner not found." };
      if (body.name) pc.name = body.name.trim();
      if (body.phone) pc.phone = body.phone.trim();
      if (body.location) pc.location = body.location.trim();
      if (body.organization !== undefined) pc.organization = body.organization.trim();
      pc.updatedAt = new Date().toISOString();
      saveDb(db);
      return { status: "success", message: "PC information updated!" };
    }
    if (method === "DELETE") {
      const idx = db.pcs.findIndex((p) => p._id === id);
      if (idx === -1) return { status: "fail", error: "PC partner not found." };
      db.pcs.splice(idx, 1);
      saveDb(db);
      return { status: "success", message: "PC partner deleted." };
    }
  }

  return { status: "fail", error: `Unhandled demo route: ${method} ${pathname}` };
};
