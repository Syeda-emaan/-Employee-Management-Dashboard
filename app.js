document.addEventListener("DOMContentLoaded", () => {
    console.log("DOM Content Loaded");
    
    // Check if user is logged in
    const isLoggedIn = localStorage.getItem("isLoggedIn");
    
    if (!isLoggedIn) {
        // Redirect to login if not authenticated
        // window.location.href = "login.html";
        // Uncomment above line in production
    }

    // Initialize app FIRST
    HybridApp.init();

    // THEN attach logout button listener - CRITICAL!
    setTimeout(() => {
        const userFooterBtn = document.getElementById("userFooterBtn");
        console.log("Logout button element:", userFooterBtn);
        
        if (userFooterBtn) {
            userFooterBtn.addEventListener("click", function(e) {
                e.preventDefault();
                e.stopPropagation();
                
                console.log("✓ Logout button clicked!");
                
                if (confirm("Do you want to logout?")) {
                    console.log("User confirmed logout");
                    
                    // Clear ALL user data
                    localStorage.clear();
                    
                    console.log("localStorage cleared completely");
                    
                    // Redirect to login
                    window.location.href = "login.html";
                }
            });
            console.log("✓ Logout listener attached successfully");
        } else {
            console.error("❌ Logout button NOT found in DOM!");
        }
    }, 100);
});

// ==========================================
// CONSTANTS
// ==========================================
const CUTOFF_HOUR = 9;
const CUTOFF_MINUTE = 0;

const ROSTER_STORAGE_KEY = "solace_hybrid_vault";
const ATTENDANCE_STORAGE_KEY = "solace_attendance_ledger";
const LEAVE_STORAGE_KEY = "solace_leave_ledger";
const USER_SESSION_KEY = "solace_active_user_session";

// ==========================================
// DEFAULT ROSTER
// ==========================================
const initialRoster = [
    {
        id: "301",
        name: "Syeda Emaan Fatima",
        email: "emaan@capregsoft.com",
        department: "Engineering",
        role: "Frontend Engineer",
        salary: 115000
    },
    {
        id: "302",
        name: "Ahmad Khan",
        email: "ahmad@capregsoft.com",
        department: "Design",
        role: "UI/UX Developer",
        salary: 85000
    },
    {
        id: "303",
        name: "Laiba Shah",
        email: "laiba@capregsoft.com",
        department: "Marketing",
        role: "Growth Specialist",
        salary: 68000
    }
];

// ==========================================
// DEFAULT SESSION
// ==========================================
const defaultUserSession = {
    name: "Sarah Chen",
    role: "HR Executive Manager",
    initials: "SC"
};

// ==========================================
// STORAGE ENGINE
// ==========================================
const UnifiedStorageEngine = (() => {
    return {
        fetchRoster() {
            if (!localStorage.getItem(ROSTER_STORAGE_KEY)) {
                localStorage.setItem(ROSTER_STORAGE_KEY, JSON.stringify(initialRoster));
            }
            return JSON.parse(localStorage.getItem(ROSTER_STORAGE_KEY));
        },

        saveRoster(data) {
            localStorage.setItem(ROSTER_STORAGE_KEY, JSON.stringify(data));
        },

        fetchAttendance() {
            if (!localStorage.getItem(ATTENDANCE_STORAGE_KEY)) {
                localStorage.setItem(ATTENDANCE_STORAGE_KEY, JSON.stringify([]));
            }
            return JSON.parse(localStorage.getItem(ATTENDANCE_STORAGE_KEY));
        },

        saveAttendance(data) {
            localStorage.setItem(ATTENDANCE_STORAGE_KEY, JSON.stringify(data));
        },

        fetchLeaves() {
            if (!localStorage.getItem(LEAVE_STORAGE_KEY)) {
                localStorage.setItem(LEAVE_STORAGE_KEY, JSON.stringify([]));
            }
            return JSON.parse(localStorage.getItem(LEAVE_STORAGE_KEY));
        },

        saveLeaves(data) {
            localStorage.setItem(LEAVE_STORAGE_KEY, JSON.stringify(data));
        },

        fetchSession() {
            // Get logged-in user from localStorage, otherwise use default
            const userEmail = localStorage.getItem('userEmail');
            const userName = localStorage.getItem('userName');
            const userRole = localStorage.getItem('userRole');
            
            if (userEmail && userName && userRole) {
                const initials = userName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
                const session = {
                    name: userName,
                    role: userRole,
                    initials: initials,
                    email: userEmail
                };
                localStorage.setItem(USER_SESSION_KEY, JSON.stringify(session));
                return session;
            }

            if (!localStorage.getItem(USER_SESSION_KEY)) {
                localStorage.setItem(USER_SESSION_KEY, JSON.stringify(defaultUserSession));
            }
            return JSON.parse(localStorage.getItem(USER_SESSION_KEY));
        },

        saveSession(data) {
            localStorage.setItem(USER_SESSION_KEY, JSON.stringify(data));
        }
    };
})();

// ==========================================
// HYBRID APP
// ==========================================
const HybridApp = {
    nodesMap: {
        navItems: document.querySelectorAll(".nav-item"),
        viewPanes: document.querySelectorAll(".view-content-pane"),

        viewTitle: document.querySelector(".greeting-block h1"),
        viewSubtitle: document.querySelector(".greeting-block p"),
        globalHeaderActions: document.getElementById("globalHeaderActions"),

        systemOperationalDate: document.getElementById("systemOperationalDate"),

        hamburgerMenuOpenBtn: document.getElementById("hamburgerMenuOpenBtn"),
        sidebarMobileDismissBtn: document.getElementById("sidebarMobileDismissBtn"),
        sidebarPanelNode: document.getElementById("sidebarPanelNode"),
        sidebarMobileOverlay: document.getElementById("sidebarMobileOverlay"),

        attendanceStreamTitle: document.getElementById("attendanceStreamTitle"),
        terminalLedgerTitle: document.getElementById("terminalLedgerTitle"),
        leaveRegistryTitle: document.getElementById("leaveRegistryTitle"),

        streamContainer: document.getElementById("rosterDataStream"),
        noRecordsFallback: document.getElementById("noRecordsFallback"),

        dashboardAttendanceLog: document.getElementById("dashboardAttendanceLog"),

        presentFeedContainer: document.getElementById("presentFeedContainer"),
        leaveFeedContainer: document.getElementById("leaveFeedContainer"),

        presentRatio: document.getElementById("presentRatio"),
        leaveRatio: document.getElementById("leaveRatio"),

        dashPresentCount: document.getElementById("dashPresentCount"),
        dashLeaveCount: document.getElementById("dashLeaveCount"),
        dashLateCount: document.getElementById("dashLateCount"),

        payrollTotalDisbursed: document.getElementById("payrollTotalDisbursed"),

        presentGaugeArc: document.getElementById("presentGaugeArc"),
        presentPercentageText: document.getElementById("presentPercentageText"),

        leaveGaugeArc: document.getElementById("leaveGaugeArc"),
        leavePercentageText: document.getElementById("leavePercentageText"),

        lateGaugeArc: document.getElementById("lateGaugeArc"),
        latePercentageText: document.getElementById("latePercentageText"),

        sidebarLiveMetrics: document.getElementById("sidebarLiveMetrics"),

        accountSelectorToggle: document.getElementById("accountSelectorToggle"),
        sessionDropdownBubble: document.getElementById("sessionDropdownBubble"),

        footerAvatarNode: document.getElementById("footerAvatarNode"),
        footerNameNode: document.getElementById("footerNameNode"),
        footerRoleNode: document.getElementById("footerRoleNode"),

        historyArchivedLogsTableBody: document.getElementById("historyArchivedLogsTableBody"),

        histPresentCount: document.getElementById("histPresentCount"),
        histLateCount: document.getElementById("histLateCount"),
        histLeaveCount: document.getElementById("histLeaveCount"),

        btnTerminalCheckIn: document.getElementById("btnTerminalCheckIn"),
        btnTerminalCheckOut: document.getElementById("btnTerminalCheckOut"),

        leaveAllocationForm: document.getElementById("leaveAllocationForm"),
        attendanceEmployeeSelect: document.getElementById("attendanceEmployeeSelect"),
        leaveEmployeeSelect: document.getElementById("leaveEmployeeSelect"),
        leaveReasonInput: document.getElementById("leaveReasonInput"),
        leaveDurationInput: document.getElementById("leaveDurationInput"),

        openAddModal: document.getElementById("openAddModal"),
        closeCross: document.getElementById("closeCross"),
        closeCancel: document.getElementById("closeCancel"),

        configForm: document.getElementById("configForm"),
        globalSearchDropdown: document.getElementById("globalSearchDropdown"),

        modalOverlay: document.getElementById("modalOverlay"),
        errorName: document.getElementById("errorName"),
        errorEmail: document.getElementById("errorEmail"),
        sheetTitle: document.getElementById("sheetTitle"),
        targetProfileId: document.getElementById("targetProfileId"),
        inputName: document.getElementById("inputName"),
        inputEmail: document.getElementById("inputEmail"),
        inputDept: document.getElementById("inputDept"),
        inputRole: document.getElementById("inputRole"),
        inputSalary: document.getElementById("inputSalary"),
        commitBtn: document.getElementById("commitBtn"),

        terminalAttendanceTableBody: document.getElementById("terminalAttendanceTableBody"),
        leaveRegistryTableBody: document.getElementById("leaveRegistryTableBody")
    },

    init() {
        console.log("=== HybridApp Initializing ===");
        
        // FIRST: Check if user is logged in
        const savedUserEmail = localStorage.getItem("userEmail");
        const savedUserName = localStorage.getItem("userName");
        const savedUserRole = localStorage.getItem("userRole");
        const savedUserInitials = localStorage.getItem("userInitials");

        console.log("Checking localStorage for logged-in user...", {
            savedUserEmail,
            savedUserName,
            savedUserRole,
            savedUserInitials
        });

        // If user is logged in, use their data IMMEDIATELY
        if (savedUserEmail && savedUserName && savedUserRole) {
            console.log("✓ Logged-in user found! Using their data.");
            this.activeUserSession = {
                name: savedUserName,
                role: savedUserRole,
                initials: savedUserInitials || savedUserName.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2),
                email: savedUserEmail
            };
            UnifiedStorageEngine.saveSession(this.activeUserSession);
        } else {
            console.log("✗ No logged-in user found. Using default session.");
            // Use default session
            this.activeUserSession = UnifiedStorageEngine.fetchSession();
        }

        this.currentRoster = UnifiedStorageEngine.fetchRoster();
        this.attendanceLogs = UnifiedStorageEngine.fetchAttendance();
        this.leaveLogs = UnifiedStorageEngine.fetchLeaves();

        this.activeView = "dashboard";

        const todayStr = new Date().toISOString().split("T")[0];
        this.selectedDate = todayStr;

        if (this.nodesMap.systemOperationalDate) {
            this.nodesMap.systemOperationalDate.value = todayStr;
        }

        console.log("Final activeUserSession:", this.activeUserSession);
        
        this.applySessionContextUI();
        this.bindEventsPipeline();
        this.refreshDropdownSelectors();
        this.syncSystemMetrics();
        
        console.log("=== HybridApp Initialized ===");
    },

    applySessionContextUI() {
        console.log("Applying session context. Active User Session:", this.activeUserSession);
        
        if (this.nodesMap.footerAvatarNode) {
            this.nodesMap.footerAvatarNode.textContent = this.activeUserSession.initials;
            console.log("Avatar set to:", this.activeUserSession.initials);
        }
        if (this.nodesMap.footerNameNode) {
            this.nodesMap.footerNameNode.textContent = this.activeUserSession.name;
            console.log("Name set to:", this.activeUserSession.name);
        }
        if (this.nodesMap.footerRoleNode) {
            this.nodesMap.footerRoleNode.textContent = this.activeUserSession.role;
            console.log("Role set to:", this.activeUserSession.role);
        }

        // Update greeting
        const greetingElement = document.querySelector(".greeting-block h1");
        if (greetingElement) {
            const firstName = this.activeUserSession.name.split(" ")[0];
            greetingElement.textContent = `Hello, ${firstName}!`;
            console.log("Greeting updated to: Hello,", firstName);
        }
    },

    bindEventsPipeline() {
        if (this.nodesMap.hamburgerMenuOpenBtn) {
            this.nodesMap.hamburgerMenuOpenBtn.addEventListener("click", () => {
                this.toggleMobileSidebarState(true);
            });
        }

        if (this.nodesMap.sidebarMobileDismissBtn) {
            this.nodesMap.sidebarMobileDismissBtn.addEventListener("click", () => {
                this.toggleMobileSidebarState(false);
            });
        }

        if (this.nodesMap.sidebarMobileOverlay) {
            this.nodesMap.sidebarMobileOverlay.addEventListener("click", () => {
                this.toggleMobileSidebarState(false);
            });
        }

        this.nodesMap.navItems.forEach(item => {
            item.addEventListener("click", (e) => {
                e.preventDefault();
                this.switchActiveInterfaceView(item.getAttribute("data-view"));
                this.toggleMobileSidebarState(false);
            });
        });

        if (this.nodesMap.systemOperationalDate) {
            this.nodesMap.systemOperationalDate.addEventListener("change", e => {
                this.selectedDate = e.target.value;
                this.syncSystemMetrics();
            });
        }

        if (this.nodesMap.accountSelectorToggle) {
            this.nodesMap.accountSelectorToggle.addEventListener("click", e => {
                e.stopPropagation();
                if (this.nodesMap.sessionDropdownBubble) {
                    this.nodesMap.sessionDropdownBubble.classList.toggle("hidden");
                }
            });
        }

        document.querySelectorAll(".session-option").forEach(option => {
            option.addEventListener("click", () => {
                this.activeUserSession = {
                    name: option.dataset.name,
                    role: option.dataset.role,
                    initials: option.dataset.initials
                };
                UnifiedStorageEngine.saveSession(this.activeUserSession);
                this.applySessionContextUI();
                if (this.nodesMap.sessionDropdownBubble) {
                    this.nodesMap.sessionDropdownBubble.classList.add("hidden");
                }
            });
        });

        document.addEventListener("click", () => {
            if (this.nodesMap.sessionDropdownBubble) {
                this.nodesMap.sessionDropdownBubble.classList.add("hidden");
            }
        });

        if (this.nodesMap.btnTerminalCheckIn) {
            this.nodesMap.btnTerminalCheckIn.addEventListener("click", () => {
                this.executeCheckInAction();
            });
        }

        if (this.nodesMap.btnTerminalCheckOut) {
            this.nodesMap.btnTerminalCheckOut.addEventListener("click", () => {
                this.executeCheckOutAction();
            });
        }

        if (this.nodesMap.leaveAllocationForm) {
            this.nodesMap.leaveAllocationForm.addEventListener("submit", e => {
                this.executeLeaveAllocation(e);
            });
        }

        if (this.nodesMap.openAddModal) {
            this.nodesMap.openAddModal.addEventListener("click", e => {
                e.preventDefault();
                e.stopPropagation();
                this.toggleModalSheet();
            });
        }

        if (this.nodesMap.closeCross) {
            this.nodesMap.closeCross.addEventListener("click", () => {
                this.hideModalSheet();
            });
        }

        if (this.nodesMap.closeCancel) {
            this.nodesMap.closeCancel.addEventListener("click", () => {
                this.hideModalSheet();
            });
        }

        if (this.nodesMap.configForm) {
            this.nodesMap.configForm.addEventListener("submit", e => {
                this.processFormLifecycle(e);
            });
        }

        if (this.nodesMap.globalSearchDropdown) {
            this.nodesMap.globalSearchDropdown.addEventListener("change", () => {
                this.renderRosterView();
            });
        }
    },

    toggleMobileSidebarState(shouldOpen) {
        if (!this.nodesMap.sidebarPanelNode || !this.nodesMap.sidebarMobileOverlay) return;

        if (shouldOpen) {
            this.nodesMap.sidebarPanelNode.classList.add("mobile-active");
            this.nodesMap.sidebarMobileOverlay.classList.remove("hidden");
        } else {
            this.nodesMap.sidebarPanelNode.classList.remove("mobile-active");
            this.nodesMap.sidebarMobileOverlay.classList.add("hidden");
        }
    },

    switchActiveInterfaceView(targetView) {
        this.activeView = targetView;

        this.nodesMap.navItems.forEach(btn => {
            if (btn.dataset.view === targetView) {
                btn.classList.add("active");
            } else {
                btn.classList.remove("active");
            }
        });

        this.nodesMap.viewPanes.forEach(view => {
            if (view.id === `view-${targetView}`) {
                view.classList.remove("hidden");
            } else {
                view.classList.add("hidden");
            }
        });

        this.syncSystemMetrics();
    },

    refreshDropdownSelectors() {
        if (!this.nodesMap.attendanceEmployeeSelect || !this.nodesMap.leaveEmployeeSelect) return;

        this.nodesMap.attendanceEmployeeSelect.innerHTML = '<option value="">-- Select Employee --</option>';
        this.nodesMap.leaveEmployeeSelect.innerHTML = '<option value="">-- Select Employee --</option>';

        this.currentRoster.forEach(employee => {
            const attendanceOption = document.createElement("option");
            attendanceOption.value = employee.id;
            attendanceOption.textContent = `${employee.name} (${employee.department})`;
            this.nodesMap.attendanceEmployeeSelect.appendChild(attendanceOption);

            const leaveOption = document.createElement("option");
            leaveOption.value = employee.id;
            leaveOption.textContent = `${employee.name} (${employee.department})`;
            this.nodesMap.leaveEmployeeSelect.appendChild(leaveOption);
        });
    },

    executeCheckInAction() {
        const empId = this.nodesMap.attendanceEmployeeSelect.value;
        if (!empId) {
            alert("Select an employee first.");
            return;
        }

        const employee = this.currentRoster.find(emp => emp.id === empId);
        if (!employee) return;

        if (this.leaveLogs.some(leave => leave.employeeId === empId && leave.date === this.selectedDate)) {
            alert(`${employee.name} is already marked on leave.`);
            return;
        }

        const existingLog = this.attendanceLogs.find(log => log.employeeId === empId && log.date === this.selectedDate);
        if (existingLog) {
            alert(`${employee.name} already has attendance for this date.`);
            return;
        }

        const now = new Date();
        const checkInTime = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

        let attendanceStatus = "Present";
        if (now.getHours() > CUTOFF_HOUR || (now.getHours() === CUTOFF_HOUR && now.getMinutes() > CUTOFF_MINUTE)) {
            attendanceStatus = "Late";
        }

        this.attendanceLogs.push({
            id: "ATT-" + Date.now().toString().slice(-4),
            date: this.selectedDate,
            employeeId: employee.id,
            name: employee.name,
            department: employee.department,
            checkIn: checkInTime,
            checkOut: "—",
            status: attendanceStatus
        });

        UnifiedStorageEngine.saveAttendance(this.attendanceLogs);
        this.syncSystemMetrics();
        alert(`Check-in recorded for ${employee.name}.`);
    },

    executeCheckOutAction() {
        const empId = this.nodesMap.attendanceEmployeeSelect.value;
        if (!empId) {
            alert("Select an employee first.");
            return;
        }

        const attendance = this.attendanceLogs.find(log =>
            log.employeeId === empId && log.date === this.selectedDate && (log.status === "Present" || log.status === "Late")
        );

        if (!attendance) {
            alert("No active check-in found.");
            return;
        }

        attendance.checkOut = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        attendance.status = "Completed";

        UnifiedStorageEngine.saveAttendance(this.attendanceLogs);
        this.syncSystemMetrics();
        alert("Check-out completed successfully.");
    },

    executeLeaveAllocation(e) {
        e.preventDefault();

        const empId = this.nodesMap.leaveEmployeeSelect.value;
        const reason = this.nodesMap.leaveReasonInput.value.trim();
        const duration = this.nodesMap.leaveDurationInput.value;

        if (!empId || !reason || !duration) {
            alert("Please fill all fields.");
            return;
        }

        const employee = this.currentRoster.find(emp => emp.id === empId);
        if (!employee) return;

        if (this.attendanceLogs.some(log => log.employeeId === empId && log.date === this.selectedDate)) {
            alert(`${employee.name} already has attendance for this date.`);
            return;
        }

        if (this.leaveLogs.some(leave => leave.employeeId === empId && leave.date === this.selectedDate)) {
            alert(`${employee.name} already has a leave entry.`);
            return;
        }

        this.leaveLogs.push({
            id: "LV-" + Date.now().toString().slice(-4),
            date: this.selectedDate,
            employeeId: employee.id,
            name: employee.name,
            department: employee.department,
            reason,
            duration
        });

        UnifiedStorageEngine.saveLeaves(this.leaveLogs);
        if (this.nodesMap.leaveAllocationForm) {
            this.nodesMap.leaveAllocationForm.reset();
        }
        this.syncSystemMetrics();
        alert("Leave allocated successfully.");
    },

    revokeLeaveAllocation(id) {
        if (!confirm("Revoke this leave record?")) return;

        this.leaveLogs = this.leaveLogs.filter(leave => leave.id !== id);
        UnifiedStorageEngine.saveLeaves(this.leaveLogs);
        this.syncSystemMetrics();
    },

    renderRosterView() {
        if (!this.nodesMap.streamContainer) return;

        const selectedDepartment = this.nodesMap.globalSearchDropdown
            ? this.nodesMap.globalSearchDropdown.value
            : "";

        const filteredRoster = this.currentRoster.filter(employee => {
            if (!selectedDepartment) return true;
            return employee.department === selectedDepartment;
        });

        this.nodesMap.streamContainer.innerHTML = "";

        if (filteredRoster.length === 0) {
            if (this.nodesMap.noRecordsFallback) {
                this.nodesMap.noRecordsFallback.classList.remove("hidden");
            }
            return;
        }

        if (this.nodesMap.noRecordsFallback) {
            this.nodesMap.noRecordsFallback.classList.add("hidden");
        }

        filteredRoster.forEach(employee => {
            const card = document.createElement("div");
            card.className = "roster-card";
            card.innerHTML = `
                <div style="padding: 1rem; background: #f3f4f6; border-radius: 10px; margin-bottom: 1rem;">
                    <strong>${employee.name}</strong> - ${employee.department}
                    <p>${employee.role}</p>
                    <small>${employee.email}</small>
                    <div style="margin-top: 0.5rem;">
                        <button class="row-btn edit" onclick="HybridApp.editProfilePipeline('${employee.id}')">Edit</button>
                        <button class="row-btn delete" onclick="HybridApp.terminateProfilePipeline('${employee.id}')">Delete</button>
                    </div>
                </div>
            `;
            this.nodesMap.streamContainer.appendChild(card);
        });
    },

    syncSystemMetrics() {
        const rosterCount = this.currentRoster.length;
        document.querySelectorAll(".dynamic-stat-total").forEach(el => {
            el.textContent = rosterCount;
        });

        const formattedDateLabel = `(${this.selectedDate})`;

        if (this.nodesMap.attendanceStreamTitle) {
            this.nodesMap.attendanceStreamTitle.textContent = `Attendance Stream ${formattedDateLabel}`;
        }
        if (this.nodesMap.terminalLedgerTitle) {
            this.nodesMap.terminalLedgerTitle.textContent = `Terminal Ledger ${formattedDateLabel}`;
        }
        if (this.nodesMap.leaveRegistryTitle) {
            this.nodesMap.leaveRegistryTitle.textContent = `Leave Registry ${formattedDateLabel}`;
        }

        const dayAttendance = this.attendanceLogs.filter(log => log.date === this.selectedDate);
        const dayLeaves = this.leaveLogs.filter(log => log.date === this.selectedDate);

        const deptTypes = [
            { name: "Engineering", css: "eng" },
            { name: "Design", css: "des" },
            { name: "Marketing", css: "mkt" },
            { name: "HR", css: "hrd" }
        ];

        if (this.nodesMap.sidebarLiveMetrics) {
            this.nodesMap.sidebarLiveMetrics.innerHTML = "";
            deptTypes.forEach(dept => {
                const totalDeptCount = this.currentRoster.filter(emp => emp.department === dept.name).length;
                const badge = document.createElement("div");
                badge.className = "tag-item";
                badge.innerHTML = `
                    <span class="tag-left-label">
                        <span class="dot ${dept.css}"></span>
                        ${dept.name} Node
                    </span>
                    <span class="metrics-count-badge">${totalDeptCount}</span>
                `;
                this.nodesMap.sidebarLiveMetrics.appendChild(badge);
            });
        }

        const presentLogs = dayAttendance.filter(log => ["Present", "Late", "Completed"].includes(log.status));
        const presentCount = presentLogs.length;
        const leaveCount = dayLeaves.length;
        const lateCount = dayAttendance.filter(log => log.status === "Late").length;

        if (this.nodesMap.dashPresentCount) this.nodesMap.dashPresentCount.textContent = presentCount;
        if (this.nodesMap.dashLeaveCount) this.nodesMap.dashLeaveCount.textContent = leaveCount.toString().padStart(2, "0");
        if (this.nodesMap.dashLateCount) this.nodesMap.dashLateCount.textContent = lateCount;

        if (this.nodesMap.presentRatio) this.nodesMap.presentRatio.textContent = `${presentCount}/${rosterCount}`;
        if (this.nodesMap.leaveRatio) this.nodesMap.leaveRatio.textContent = `${leaveCount}/${rosterCount}`;

        const presentPercentage = rosterCount ? Math.round((presentCount / rosterCount) * 100) : 0;
        const leavePercentage = rosterCount ? Math.round((leaveCount / rosterCount) * 100) : 0;
        const latePercentage = rosterCount ? Math.round((lateCount / rosterCount) * 100) : 0;

        if (this.nodesMap.presentPercentageText) this.nodesMap.presentPercentageText.textContent = `${presentPercentage}%`;
        if (this.nodesMap.leavePercentageText) this.nodesMap.leavePercentageText.textContent = `${leavePercentage}%`;
        if (this.nodesMap.latePercentageText) this.nodesMap.latePercentageText.textContent = `${latePercentage}%`;

        // Clear all containers
        if (this.nodesMap.dashboardAttendanceLog) this.nodesMap.dashboardAttendanceLog.innerHTML = "";
        if (this.nodesMap.presentFeedContainer) this.nodesMap.presentFeedContainer.innerHTML = "";
        if (this.nodesMap.leaveFeedContainer) this.nodesMap.leaveFeedContainer.innerHTML = "";
        if (this.nodesMap.terminalAttendanceTableBody) this.nodesMap.terminalAttendanceTableBody.innerHTML = "";
        if (this.nodesMap.leaveRegistryTableBody) this.nodesMap.leaveRegistryTableBody.innerHTML = "";
        if (this.nodesMap.historyArchivedLogsTableBody) this.nodesMap.historyArchivedLogsTableBody.innerHTML = "";

        if (this.nodesMap.histPresentCount) this.nodesMap.histPresentCount.textContent = presentCount;
        if (this.nodesMap.histLateCount) this.nodesMap.histLateCount.textContent = lateCount;
        if (this.nodesMap.histLeaveCount) this.nodesMap.histLeaveCount.textContent = leaveCount;

        dayAttendance.forEach(log => {
            const tableRow = document.createElement("tr");
            tableRow.innerHTML = `
                <td><strong>${log.name}</strong></td>
                <td>${log.department}</td>
                <td>${log.checkIn}</td>
                <td>${log.checkOut}</td>
                <td><span style="background: #e0f2fe; padding: 0.25rem 0.5rem; border-radius: 5px;">${log.status}</span></td>
            `;

            if (this.nodesMap.dashboardAttendanceLog) this.nodesMap.dashboardAttendanceLog.appendChild(tableRow);
            if (this.nodesMap.terminalAttendanceTableBody) this.nodesMap.terminalAttendanceTableBody.appendChild(tableRow.cloneNode(true));

            const historyRow = document.createElement("tr");
            historyRow.innerHTML = `
                <td><strong>${log.name}</strong></td>
                <td>${log.department}</td>
                <td><span style="background: #e0f2fe; padding: 0.25rem 0.5rem; border-radius: 5px;">${log.status}</span></td>
                <td>In: ${log.checkIn} | Out: ${log.checkOut}</td>
            `;
            if (this.nodesMap.historyArchivedLogsTableBody) this.nodesMap.historyArchivedLogsTableBody.appendChild(historyRow);

            if (log.status !== "Completed") {
                const feed = document.createElement("div");
                feed.className = "feed-user-row";
                feed.innerHTML = `
                    <div class="feed-avatar avatar-green">✓</div>
                    <div class="feed-user-info">
                        <h5>${log.name}</h5>
                        <p>${log.department}</p>
                    </div>
                    <div class="feed-badge-time">${log.checkIn}</div>
                `;
                if (this.nodesMap.presentFeedContainer) this.nodesMap.presentFeedContainer.appendChild(feed);
            }
        });

        dayLeaves.forEach(log => {
            const feed = document.createElement("div");
            feed.className = "feed-user-row";
            feed.innerHTML = `
                <div class="feed-avatar avatar-yellow">📌</div>
                <div class="feed-user-info">
                    <h5>${log.name}</h5>
                    <p>${log.reason}</p>
                </div>
                <div class="feed-badge-time">${log.duration}d</div>
            `;
            if (this.nodesMap.leaveFeedContainer) this.nodesMap.leaveFeedContainer.appendChild(feed);

            const leaveRow = document.createElement("tr");
            leaveRow.innerHTML = `
                <td><strong>${log.name}</strong></td>
                <td>${log.department}</td>
                <td>${log.reason}</td>
                <td>${log.duration} Days</td>
                <td><button class="row-btn delete" onclick="HybridApp.revokeLeaveAllocation('${log.id}')">Revoke</button></td>
            `;
            if (this.nodesMap.leaveRegistryTableBody) this.nodesMap.leaveRegistryTableBody.appendChild(leaveRow);

            const historyLeave = document.createElement("tr");
            historyLeave.innerHTML = `
                <td><strong>${log.name}</strong></td>
                <td>${log.department}</td>
                <td><span style="background: #fef2f2; padding: 0.25rem 0.5rem; border-radius: 5px;">On Leave</span></td>
                <td>${log.duration} Day(s) - ${log.reason}</td>
            `;
            if (this.nodesMap.historyArchivedLogsTableBody) this.nodesMap.historyArchivedLogsTableBody.appendChild(historyLeave);
        });

        if (dayAttendance.length === 0 && dayLeaves.length === 0) {
            if (this.nodesMap.historyArchivedLogsTableBody) {
                this.nodesMap.historyArchivedLogsTableBody.innerHTML = `<tr><td colspan="4" style="text-align:center;padding:2rem;">No logs for this date.</td></tr>`;
            }
        }

        const grossCompensation = this.currentRoster.reduce((sum, emp) => sum + Number(emp.salary || 0), 0);
        const monthlyDisbursed = Math.round(grossCompensation / 12);
        if (this.nodesMap.payrollTotalDisbursed) {
            this.nodesMap.payrollTotalDisbursed.textContent = `$${monthlyDisbursed.toLocaleString()}`;
        }
    },

    toggleModalSheet(targetProfile = null) {
        if (!this.nodesMap.modalOverlay) return;

        this.nodesMap.modalOverlay.classList.remove("hidden");

        if (this.nodesMap.errorName) this.nodesMap.errorName.classList.add("hidden");
        if (this.nodesMap.errorEmail) this.nodesMap.errorEmail.classList.add("hidden");

        if (targetProfile) {
            if (this.nodesMap.sheetTitle) this.nodesMap.sheetTitle.textContent = "Modify Employee Record";
            if (this.nodesMap.targetProfileId) this.nodesMap.targetProfileId.value = targetProfile.id;
            if (this.nodesMap.inputName) this.nodesMap.inputName.value = targetProfile.name;
            if (this.nodesMap.inputEmail) this.nodesMap.inputEmail.value = targetProfile.email;
            if (this.nodesMap.inputDept) this.nodesMap.inputDept.value = targetProfile.department;
            if (this.nodesMap.inputRole) this.nodesMap.inputRole.value = targetProfile.role;
            if (this.nodesMap.inputSalary) this.nodesMap.inputSalary.value = targetProfile.salary;
            if (this.nodesMap.commitBtn) this.nodesMap.commitBtn.textContent = "Update Record";
        } else {
            if (this.nodesMap.sheetTitle) this.nodesMap.sheetTitle.textContent = "Add New Employee";
            if (this.nodesMap.configForm) this.nodesMap.configForm.reset();
            if (this.nodesMap.targetProfileId) this.nodesMap.targetProfileId.value = "";
            if (this.nodesMap.commitBtn) this.nodesMap.commitBtn.textContent = "Deploy Record";
        }
    },

    hideModalSheet() {
        if (this.nodesMap.modalOverlay) {
            this.nodesMap.modalOverlay.classList.add("hidden");
        }
    },

    processFormLifecycle(e) {
        e.preventDefault();

        const id = this.nodesMap.targetProfileId.value;
        const name = this.nodesMap.inputName.value.trim();
        const email = this.nodesMap.inputEmail.value.trim();
        const department = this.nodesMap.inputDept.value;
        const role = this.nodesMap.inputRole.value.trim();
        const salary = this.nodesMap.inputSalary.value;

        const nameRegex = /^[A-Za-z\s]+$/;
        const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
        const blockedDomains = ["gmail.com", "yahoo.com", "hotmail.com", "outlook.com", "live.com", "icloud.com"];

        let hasError = false;

        if (!nameRegex.test(name)) {
            if (this.nodesMap.errorName) this.nodesMap.errorName.classList.remove("hidden");
            hasError = true;
        } else if (this.nodesMap.errorName) {
            this.nodesMap.errorName.classList.add("hidden");
        }

        const emailDomain = email.includes("@") ? email.split("@")[1].toLowerCase() : "";
        if (!emailRegex.test(email) || blockedDomains.includes(emailDomain)) {
            if (this.nodesMap.errorEmail) this.nodesMap.errorEmail.classList.remove("hidden");
            hasError = true;
        } else if (this.nodesMap.errorEmail) {
            this.nodesMap.errorEmail.classList.add("hidden");
        }

        if (!department) {
            alert("Please select a department.");
            hasError = true;
        }

        if (hasError) return;

        if (id) {
            this.currentRoster = this.currentRoster.map(emp =>
                emp.id === id ? { id, name, email, department, role, salary } : emp
            );
        } else {
            this.currentRoster.push({
                id: "SOL-" + Date.now().toString().slice(-4),
                name,
                email,
                department,
                role,
                salary
            });
        }

        UnifiedStorageEngine.saveRoster(this.currentRoster);
        this.refreshDropdownSelectors();
        this.hideModalSheet();
        this.renderRosterView();
        this.switchActiveInterfaceView("team");
    },

    editProfilePipeline(id) {
        const target = this.currentRoster.find(emp => emp.id === id);
        if (target) this.toggleModalSheet(target);
    },

    terminateProfilePipeline(id) {
        if (confirm("Delete this employee record?")) {
            this.currentRoster = this.currentRoster.filter(emp => emp.id !== id);
            this.leaveLogs = this.leaveLogs.filter(log => log.employeeId !== id);
            this.attendanceLogs = this.attendanceLogs.filter(log => log.employeeId !== id);

            UnifiedStorageEngine.saveRoster(this.currentRoster);
            UnifiedStorageEngine.saveLeaves(this.leaveLogs);
            UnifiedStorageEngine.saveAttendance(this.attendanceLogs);

            this.refreshDropdownSelectors();
            this.renderRosterView();
            this.syncSystemMetrics();
        }
    }
};