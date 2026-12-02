
document.addEventListener("DOMContentLoaded", function () {


    const confirmationRef = document.getElementById("confirmation-ref");
    const confirmationCode = document.getElementById("confirmation-code");

    if (confirmationRef && confirmationCode) {
        const saved = JSON.parse(
            sessionStorage.getItem("stationcareLastReport") || "null"
        );

        if (saved) {
            confirmationRef.textContent = saved.reference;
            confirmationCode.textContent = saved.trackingCode;
        } else {
            confirmationRef.textContent = "No recent report";
            confirmationCode.textContent = "—";
        }
    }
	
    const form = document.getElementById("report-form");

    if (!form) {
        return;
    }

        form.addEventListener("submit", function (event) {
            event.preventDefault();
        });


    const submitButton = document.getElementById("submit-report");
    const errorMessage = document.getElementById("error-message");
    const dateInput = document.getElementById("date");
    const anonymous = document.getElementById("anonymous");
    const fullname = document.getElementById("fullname");
    const email = document.getElementById("email");

	
		const captchaQuestion = document.getElementById("captcha-question");
		const captchaAnswer = document.getElementById("captcha-answer");
		
		const captchaFirstNumber = Math.floor(Math.random() * 8) + 2;
		const captchaSecondNumber = Math.floor(Math.random() * 8) + 2;
		
		captchaQuestion.textContent =
		    `Anti-Spam Verification: What is ${captchaFirstNumber} + ${captchaSecondNumber}?`;


    const now = new Date();

    const today = [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, "0"),
        String(now.getDate()).padStart(2, "0")
    ].join("-");

    dateInput.max = today;

    anonymous.addEventListener("change", function () {
        if (anonymous.checked) {
            fullname.value = "";
            email.value = "";
        }

        fullname.disabled = anonymous.checked;
        email.disabled = anonymous.checked;
    });

    function showError(message, field) {
        errorMessage.classList.remove("success");
        errorMessage.textContent = message;

        if (field) {
            field.focus();
        }
    }

    submitButton.addEventListener("click", function () {

        errorMessage.textContent = "";
        errorMessage.classList.remove("success");

        const category = document.getElementById("category");
        const title = document.getElementById("title");
        const description = document.getElementById("description");
        const station = document.getElementById("station");
        const area = document.getElementById("area");
        const severity = document.getElementById("severity");
        const photo = document.getElementById("photo");
        const privacy = document.getElementById("privacy");

        if (!category.value) {
            showError(
                "Please select the type of station facility problem you want to report.",
                category
            );
            return;
        }

        if (title.value.trim().length < 5) {
            showError(
                "Please enter a report title with at least 5 characters.",
                title
            );
            return;
        }

        if (description.value.trim().length < 20) {
            showError(
                "Please provide a description of at least 20 characters.",
                description
            );
            return;
        }

        if (!station.value) {
            showError(
                "Please select an MRT-3 station.",
                station
            );
            return;
        }

        if (area.value.trim().length < 3) {
            showError(
                "Please specify the affected station area.",
                area
            );
            return;
        }

        if (!dateInput.value || dateInput.value > today) {
            showError(
                "Please select a valid date that is not in the future.",
                dateInput
            );
            return;
        }

        if (!severity.value) {
            showError(
                "Please select the severity of the problem.",
                severity
            );
            return;
        }

        if (!email.disabled && !email.checkValidity()) {
            showError(
                "Please enter a valid email address or leave this field blank.",
                email
            );
            return;
        }

        if (photo.files.length > 0) {
            const file = photo.files[0];

            if (!/\.(jpg|jpeg|png)$/i.test(file.name) ||
                (file.type && !["image/jpeg", "image/png"].includes(file.type))) {
                showError(
                    "Unsupported file format. Please upload a JPG or PNG image.",
                    photo
                );
                return;
            }

            if (file.size > 5 * 1024 * 1024) {
                showError(
                    "The uploaded image exceeds the 5 MB limit.",
                    photo
                );
                return;
            }
        }

        if (!privacy.checked) {
            showError(
                "Please agree to the Privacy Policy before continuing.",
                privacy
            );
            return;
        }

					if (
					    captchaAnswer.value.trim() === "" ||
					    Number(captchaAnswer.value) !== captchaFirstNumber + captchaSecondNumber
					) {
					    showError(
					        "Please solve the anti-spam verification question correctly.",
					        captchaAnswer
					    );
					    return;
					}
		
        const nextNumber = Number(
            localStorage.getItem("stationcareCounter") || "1"
        );

        const reference =
            "SC-" + new Date().getFullYear() + "-" +
            String(nextNumber).padStart(4, "0");

        const trackingCode = Math.random()
            .toString(36)
            .slice(2, 10)
            .toUpperCase();

        
		const submittedTime = new Date().toISOString();

		const report = {
			reference: reference,
			trackingCode: trackingCode,
			category: category.options[category.selectedIndex].text,
			title: title.value.trim(),
			description: description.value.trim(),
			station: station.value,
			area: area.value.trim(),
			dateObserved: dateInput.value,
			severity: severity.value,
			status: "Submitted",
			submittedAt: submittedTime,
			history: [
				{
					status: "Submitted",
					changedAt: submittedTime
				}
			]
		};

        const reports = JSON.parse(
            localStorage.getItem("stationcareReports") || "[]"
        );

        reports.push(report);

        localStorage.setItem(
            "stationcareReports",
            JSON.stringify(reports)
        );

        localStorage.setItem(
            "stationcareCounter",
            String(nextNumber + 1)
        );

        sessionStorage.setItem(
            "stationcareLastReport",
            JSON.stringify({
                reference: reference,
                trackingCode: trackingCode
            })
        );

        window.location.href = "confirmation.html";

    });

});

document.addEventListener("DOMContentLoaded", function () {

    const trackingForm = document.getElementById("tracking-form");

    if (!trackingForm) {
        return;
    }

    const referenceInput = document.getElementById("tracking-reference");
    const codeInput = document.getElementById("tracking-code");
    const trackingError = document.getElementById("tracking-error");
    const reportResult = document.getElementById("report-result");

    trackingForm.addEventListener("submit", function (event) {

        event.preventDefault();

        trackingError.textContent = "";
        reportResult.hidden = true;

        const reference = referenceInput.value.trim().toUpperCase();
        const trackingCode = codeInput.value.trim().toUpperCase();

        if (!reference || !trackingCode) {
            trackingError.textContent =
                "Please enter your reference number and tracking code.";
            return;
        }

        const reports = JSON.parse(
            localStorage.getItem("stationcareReports") || "[]"
        );

        const report = reports.find(function (item) {
            return item.reference.toUpperCase() === reference &&
                   item.trackingCode.toUpperCase() === trackingCode;
        });

        if (!report) {
            trackingError.textContent =
                "Report not found. Please check your reference number and tracking code.";
            return;
        }

        document.getElementById("detail-title").textContent =
            report.title;

        document.getElementById("detail-reference").textContent =
            report.reference;

        document.getElementById("detail-status").textContent =
            report.status;

        document.getElementById("detail-category").textContent =
            report.category;

        document.getElementById("detail-station").textContent =
            report.station;

        document.getElementById("detail-area").textContent =
            report.area;

        document.getElementById("detail-date").textContent =
            report.dateObserved;

        document.getElementById("detail-severity").textContent =
            report.severity;

        document.getElementById("detail-description").textContent =
            report.description;

       
const statusSteps = [
    "Submitted",
    "Received",
    "Under Review",
    "Assigned",
    "In Progress",
    "Resolved",
    "Closed"
];

const timeline = document.getElementById("status-timeline");

timeline.innerHTML = "";

const recordedStatuses = new Set(
    Array.isArray(report.history)
        ? report.history.map(function (entry) {
            return entry.status;
        })
        : []
);

const currentIndex = statusSteps.indexOf(report.status);

const displaySteps = statusSteps.slice();

		if (currentIndex === -1 && report.status) {
			displaySteps.push(report.status);
		}

		displaySteps.forEach(function (status, index) {

			const item = document.createElement("li");

			if (status === report.status) {
				item.textContent = status + " — Current";
				item.className = "current-status";

			} else if (recordedStatuses.has(status)) {
				item.textContent = status + " — Previously Recorded";
				item.className = "recorded-status";

			} else if (currentIndex !== -1 && index > currentIndex) {
				item.textContent = status + " — Pending";
				item.className = "pending-status";

			} else {
				item.textContent = status + " — No Recorded Update";
				item.className = "unrecorded-status";
			}

			timeline.appendChild(item);

		});


        document.getElementById("status-note").textContent =
            "Current report status: " + report.status;

        document.getElementById("update-message").textContent =
            "This is a demonstration report. No actual MRT-3 maintenance updates are available.";
			
			const historyList = document.getElementById("report-history");

			historyList.innerHTML = "";

			const historyEntries =
				Array.isArray(report.history) && report.history.length > 0
					? report.history
					: [
						{
							status: "Submitted",
							changedAt: report.submittedAt
						}
					];

			historyEntries.forEach(function (entry) {

				const item = document.createElement("li");

				const date = entry.changedAt
					? new Date(entry.changedAt)
					: null;

				const formattedDate =
					date && !Number.isNaN(date.getTime())
						? date.toLocaleString("en-PH", {
							dateStyle: "medium",
							timeStyle: "short"
						})
						: "Time unavailable";

				item.textContent =
					entry.status + " — " + formattedDate +
					(entry.note ? " — Note: " + entry.note : "");

				historyList.appendChild(item);

			});

        reportResult.hidden = false;

        reportResult.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    });

});

document.addEventListener("DOMContentLoaded", function () {

    const menuToggle = document.getElementById("menu-toggle");
    const mainNav = document.getElementById("main-nav");

    if (!menuToggle || !mainNav) {
        return;
    }

    menuToggle.addEventListener("click", function () {

        const isOpen = mainNav.classList.toggle("is-open");

        menuToggle.setAttribute("aria-expanded", String(isOpen));

        menuToggle.textContent = isOpen ? "✕ Close" : "☰ Menu";

    });

    mainNav.querySelectorAll("a").forEach(function (link) {

        link.addEventListener("click", function () {

            mainNav.classList.remove("is-open");
            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.textContent = "☰ Menu";

        });

    });

});

document.addEventListener("DOMContentLoaded", function () {

    const contactForm = document.getElementById("contact-form");

    if (!contactForm) {
        return;
    }

    const nameInput = document.getElementById("contact-name");
    const emailInput = document.getElementById("contact-email");
    const subjectInput = document.getElementById("contact-subject");
    const messageInput = document.getElementById("contact-message");
    const contactFeedback = document.getElementById("contact-feedback");

    function showContactError(message, field) {
        contactFeedback.className = "contact-error";
        contactFeedback.textContent = message;
        field.focus();
    }

    contactForm.addEventListener("submit", function (event) {

        event.preventDefault();

        contactFeedback.textContent = "";
        contactFeedback.className = "";

        if (!nameInput.value.trim()) {
            showContactError(
                "Please enter your full name.",
                nameInput
            );
            return;
        }

        if (!emailInput.validity.valid) {
            showContactError(
                "Please enter a valid email address.",
                emailInput
            );
            return;
        }

        if (!subjectInput.value) {
            showContactError(
                "Please select an inquiry subject.",
                subjectInput
            );
            return;
        }

        if (messageInput.value.trim().length < 10) {
            showContactError(
                "Your message must contain at least 10 characters.",
                messageInput
            );
            return;
        }

        contactFeedback.className = "contact-success";

        contactFeedback.textContent =
            "Your inquiry passed validation! " +
            "This is a demonstration only. " +
            "No message has been sent.";

        contactForm.reset();

    });

});

document.addEventListener("DOMContentLoaded", function () {

    const tableBody = document.getElementById("dashboard-report-rows");
    const statusFilter = document.getElementById("dashboard-status-filter");
    const emptyMessage = document.getElementById("dashboard-empty");
	const searchInput = document.getElementById("dashboard-search");
	const sortSelect = document.getElementById("dashboard-sort");

   if (!tableBody || !statusFilter || !emptyMessage ||
    !searchInput || !sortSelect) {
    return;
}

const detailPanel = document.getElementById("dashboard-detail-panel");
const closeDetailButton = document.getElementById("dashboard-detail-close");

function showReportDetails(report) {

    document.getElementById("dashboard-detail-title").textContent =
        report.title || "Untitled Report";

    document.getElementById("dashboard-detail-reference").textContent =
        report.reference || "—";

    document.getElementById("dashboard-detail-status").textContent =
        report.status || "—";

    document.getElementById("dashboard-detail-category").textContent =
        report.category || "—";

    document.getElementById("dashboard-detail-station").textContent =
        report.station || "—";

    document.getElementById("dashboard-detail-area").textContent =
        report.area || "—";

    document.getElementById("dashboard-detail-severity").textContent =
        report.severity || "—";

    document.getElementById("dashboard-detail-date").textContent =
        report.dateObserved || "—";

    const submittedDate = report.submittedAt
        ? new Date(report.submittedAt)
        : null;

    document.getElementById("dashboard-detail-submitted").textContent =
        submittedDate && !Number.isNaN(submittedDate.getTime())
            ? submittedDate.toLocaleString()
            : "—";

    document.getElementById("dashboard-detail-description").textContent =
        report.description || "No description provided.";

	
const activityList = document.getElementById(
    "dashboard-detail-history"
);

activityList.innerHTML = "";

const activities = Array.isArray(report.history)
    ? report.history
    : [];

if (activities.length === 0) {

    const item = document.createElement("li");

    item.textContent =
        "No recorded activity history is available for this report.";

    activityList.appendChild(item);

} else {

    activities.forEach(function (activity) {

        const item = document.createElement("li");

        const date = new Date(activity.changedAt);

        const formattedDate = !Number.isNaN(date.getTime())
            ? date.toLocaleString("en-PH")
            : "Date unavailable";

        item.textContent =
            activity.status + " — " + formattedDate +
            (activity.note ? " — " + activity.note : "");

        activityList.appendChild(item);

    });

}

    detailPanel.hidden = false;

    detailPanel.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

}

if (closeDetailButton) {
    closeDetailButton.addEventListener("click", function () {
        detailPanel.hidden = true;
    });
}

    let reports = [];

    try {
        const savedReports = JSON.parse(
            localStorage.getItem("stationcareReports") || "[]"
        );

        if (Array.isArray(savedReports)) {
            reports = savedReports.filter(function (report) {
                return report && typeof report === "object";
            });
        }
    } catch (error) {
        emptyMessage.textContent =
            "Unable to read saved demonstration reports.";
        return;
    }

    function countStatus(status) {
        return reports.filter(function (report) {
            return report.status === status;
        }).length;
    }

    function updateStatistics() {
        document.getElementById("dashboard-total").textContent =
            reports.length;

        document.getElementById("dashboard-submitted").textContent =
            countStatus("Submitted");

        document.getElementById("dashboard-review").textContent =
            countStatus("Under Review");

        document.getElementById("dashboard-progress").textContent =
            countStatus("In Progress");

        document.getElementById("dashboard-resolved").textContent =
            countStatus("Resolved");
    }

    function displayReports() {

        tableBody.innerHTML = "";

        
		const selectedStatus = statusFilter.value;

		const searchText = searchInput.value.trim().toLowerCase();

		const filteredReports = reports.filter(function (report) {

			const matchesStatus =
				selectedStatus === "all" ||
				report.status === selectedStatus;

			const searchableValues = [
				report.reference,
				report.title,
				report.station,
				report.category
			];

			const matchesSearch = searchableValues.some(function (value) {
				return String(value || "")
					.toLowerCase()
					.includes(searchText);
			});

			return matchesStatus && matchesSearch;

		});


		const selectedSort = sortSelect.value;

		const severityRanking = {
			High: 3,
			Medium: 2,
			Low: 1
		};

		filteredReports.sort(function (a, b) {

			if (selectedSort === "newest") {
				const dateA = Date.parse(a.submittedAt) || 0;
				const dateB = Date.parse(b.submittedAt) || 0;

				return dateB - dateA;
			}

			if (selectedSort === "oldest") {
				const dateA = Date.parse(a.submittedAt) || 0;
				const dateB = Date.parse(b.submittedAt) || 0;

				return dateA - dateB;
			}

			if (selectedSort === "severity-high") {
				return (severityRanking[b.severity] || 0) -
					(severityRanking[a.severity] || 0);
			}

			if (selectedSort === "severity-low") {
				return (severityRanking[a.severity] || 0) -
					(severityRanking[b.severity] || 0);
			}

			if (selectedSort === "station") {
				return String(a.station || "").localeCompare(
					String(b.station || "")
				);
			}

			return 0;

		});


        filteredReports.forEach(function (report) {

            const row = document.createElement("tr");

            const values = [
                report.reference,
                report.title,
                report.station,
                report.category,
                report.severity,
                report.status,
                report.dateObserved
            ];

            values.forEach(function (value) {
                const cell = document.createElement("td");
                cell.textContent = value || "—";
                row.appendChild(cell);
            });
			
const statusCell = document.createElement("td");

const statusSelect = document.createElement("select");
statusSelect.className = "dashboard-status-select";

statusSelect.setAttribute(
    "aria-label",
    "Update status for report " + report.reference
);

const statusOptions = [
    "Submitted",
    "Received",
    "Under Review",
    "Assigned",
    "In Progress",
    "Resolved",
    "Closed",
    "Rejected",
    "Duplicate",
    "Requires More Information"
];

statusOptions.forEach(function (status) {

    const option = document.createElement("option");

    option.value = status;
    option.textContent = status;

    if (status === report.status) {
        option.selected = true;
    }

    statusSelect.appendChild(option);

});

statusSelect.addEventListener("change", function () {

    
const previousStatus = report.status;

const updateNote = window.prompt(
    "Enter a short explanation for changing the status to " +
    statusSelect.value + ":"
);

if (updateNote === null) {
    statusSelect.value = previousStatus;
    return;
}

const cleanedNote = updateNote.trim().slice(0, 200);

const previousHistory = Array.isArray(report.history)
    ? report.history.slice()
    : null;

if (!Array.isArray(report.history)) {
    report.history = report.submittedAt
        ? [
            {
                status: "Submitted",
                changedAt: report.submittedAt
            }
        ]
        : [];
}

report.status = statusSelect.value;

report.history.push({
    status: report.status,
    changedAt: new Date().toISOString(),
    note: cleanedNote
});

    try {
        localStorage.setItem(
            "stationcareReports",
            JSON.stringify(reports)
        );
 
	} catch (error) {
		report.status = previousStatus;

		if (previousHistory) {
			report.history = previousHistory;
		} else {
			delete report.history;
		}

		statusSelect.value = previousStatus;

		alert("Unable to save the status change.");
		return;
	}

    updateStatistics();
    displayReports();

});

statusCell.appendChild(statusSelect);
row.appendChild(statusCell);


const viewCell = document.createElement("td");

const viewButton = document.createElement("button");

viewButton.type = "button";
viewButton.className = "dashboard-view-button";
viewButton.textContent = "View Details";

viewButton.addEventListener("click", function () {
    showReportDetails(report);
});

viewCell.appendChild(viewButton);
row.appendChild(viewCell);

            tableBody.appendChild(row);

        });

        if (filteredReports.length === 0) {
            emptyMessage.hidden = false;

            emptyMessage.textContent = reports.length === 0
                ? "No demonstration reports have been submitted yet."
                : "No reports match the selected status.";
        } else {
            emptyMessage.hidden = true;
        }

    }

    updateStatistics();

	if (!detailPanel.hidden &&
    document.getElementById("dashboard-detail-reference").textContent === report.reference) {

    document.getElementById("dashboard-detail-status").textContent =
        report.status;
}

    displayReports();

    statusFilter.addEventListener("change", function () {
        displayReports();
    });
	searchInput.addEventListener("input", function () {
    displayReports();
});
	sortSelect.addEventListener("change", function () {
    displayReports();
});

document.addEventListener("DOMContentLoaded", function () {

    const loginForm = document.getElementById("admin-login-form");

    if (loginForm) {

        loginForm.addEventListener("submit", function (event) {

            event.preventDefault();

            console.log("StationCare login form submitted");

            const username = document.getElementById("admin-username").value.trim();
            const password = document.getElementById("admin-password").value;
            const feedback = document.getElementById("login-feedback");

            const demoUsername = "emmaquino04";
            const demoPassword = "admin123";

            if (username === demoUsername && password === demoPassword) {

                sessionStorage.setItem("stationcareDemoAdmin", "true");

                window.location.href = "dashboard.html";

            } else {

                feedback.textContent = "Incorrect username or password.";
                feedback.style.color = "#B91C1C";

            }

        });

    }

    const dashboard = document.getElementById("dashboard-overview");

    if (dashboard) {

        if (sessionStorage.getItem("stationcareDemoAdmin") !== "true") {

            window.location.replace("login.html");
            return;

        }

        const logoutButton = document.getElementById("admin-logout");

        if (logoutButton) {

            logoutButton.addEventListener("click", function () {

                sessionStorage.removeItem("stationcareDemoAdmin");

                window.location.href = "login.html";

            });

        }

    }

});


});

