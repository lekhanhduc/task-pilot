// TaskPilot - Enterprise Frontend Application JavaScript

document.addEventListener('DOMContentLoaded', () => {
    loadJobs();
    loadNotificationBadgeCount();
});

// View Metadata
const tabMetadata = {
    'jobs': {
        title: 'Execution Jobs',
        subtitle: 'Monitor AI-driven code generation, test runs, and pull requests'
    },
    'create-job': {
        title: 'Dispatch New Job',
        subtitle: 'Trigger an autonomous AI agent workflow for Jira ticket or custom task'
    },
    'integrations': {
        title: 'Integrations',
        subtitle: 'Manage Atlassian Jira and GitHub credentials and repositories'
    },
    'notifications': {
        title: 'Notification Channels',
        subtitle: 'Connect and configure Discord webhooks and Email alert recipients'
    }
};

// Navigation
function switchTab(tabId) {
    document.querySelectorAll('.tab-content').forEach(element => {
        element.classList.add('hidden');
    });

    document.querySelectorAll('.sidebar-link').forEach(link => {
        link.classList.remove('active');
    });

    const activeTabContent = document.getElementById(`${tabId}-tab`);
    if (activeTabContent) {
        activeTabContent.classList.remove('hidden');
    }

    const activeSidebarLink = document.querySelector(`.sidebar-link[data-tab="${tabId}"]`);
    if (activeSidebarLink) {
        activeSidebarLink.classList.add('active');
    }

    if (tabMetadata[tabId]) {
        const topBarTitle = document.getElementById('topBarTitle');
        const topBarSubtitle = document.getElementById('topBarSubtitle');
        if (topBarTitle) topBarTitle.innerText = tabMetadata[tabId].title;
        if (topBarSubtitle) topBarSubtitle.innerText = tabMetadata[tabId].subtitle;
    }

    if (tabId === 'jobs') {
        loadJobs();
    } else if (tabId === 'integrations') {
        loadIntegrations();
    } else if (tabId === 'notifications') {
        loadNotifications();
    }
}

// Alert banner
function showAlert(message, type = 'success') {
    const container = document.getElementById('alertContainer');
    if (!container) return;

    const alertElement = document.createElement('div');
    const isSuccess = type === 'success';
    alertElement.className = isSuccess ? 'alert alert-success mb-3' : 'alert alert-danger mb-3';
    alertElement.style.padding = '12px 16px';
    alertElement.style.borderRadius = '6px';
    alertElement.style.border = isSuccess ? '1px solid #a7f3d0' : '1px solid #fecaca';
    alertElement.style.backgroundColor = isSuccess ? '#ecfdf5' : '#fef2f2';
    alertElement.style.color = isSuccess ? '#065f46' : '#991b1b';
    alertElement.style.fontSize = '14px';
    alertElement.innerText = message;

    container.appendChild(alertElement);
    setTimeout(() => {
        alertElement.remove();
    }, 5000);
}

// ---------------------------------------------------------------------------
// Jobs Management
// ---------------------------------------------------------------------------

async function loadJobs() {
    const tbody = document.getElementById('jobsTableBody');
    if (!tbody) return;

    try {
        const response = await fetch('/api/jobs');
        const apiResponse = await response.json();

        if (apiResponse.status !== 'success' || !apiResponse.data || apiResponse.data.length === 0) {
            tbody.innerHTML = `<tr><td colspan="7" class="text-center text-muted">No execution jobs found</td></tr>`;
            return;
        }

        tbody.innerHTML = apiResponse.data.map(job => {
            const statusBadge = renderStatusBadge(job.status);
            const prLink = job.pullRequestUrl
                ? `<a href="${job.pullRequestUrl}" target="_blank" style="color: var(--primary-color); font-weight: 600;">Review PR &rarr;</a>`
                : '<span class="text-muted">-</span>';
            const createdAt = job.createdAt ? new Date(job.createdAt).toLocaleString() : '-';

            return `
                <tr>
                    <td class="font-semibold">#${job.id}</td>
                    <td><span class="badge" style="background: #f3f4f6; color: #374151;">${job.ticketKey || 'MANUAL'}</span></td>
                    <td>${escapeHtml(job.ticketTitle || '-')}</td>
                    <td>${statusBadge}</td>
                    <td>${prLink}</td>
                    <td class="text-sm text-muted">${createdAt}</td>
                    <td>
                        <button class="btn btn-secondary btn-sm" onclick="viewJobDetail(${job.id})">
                            Details
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
    } catch (error) {
        tbody.innerHTML = `<tr><td colspan="7" class="text-center" style="color: var(--danger-color);">Failed to load jobs: ${escapeHtml(error.message)}</td></tr>`;
    }
}

async function viewJobDetail(jobId) {
    try {
        const [jobResponse, stepsResponse] = await Promise.all([
            fetch(`/api/jobs/${jobId}`).then(res => res.json()),
            fetch(`/api/job-steps?jobId=${jobId}`).then(res => res.json())
        ]);

        if (jobResponse.status !== 'success' || !jobResponse.data) {
            showAlert('Job details not found', 'danger');
            return;
        }

        const job = jobResponse.data;
        document.getElementById('modalJobTitle').innerText = `Job #${job.id}: ${job.ticketTitle || ''}`;
        document.getElementById('modalTicketKey').innerText = job.ticketKey || 'N/A';
        document.getElementById('modalStatus').innerHTML = renderStatusBadge(job.status);
        document.getElementById('modalBranch').innerText = job.branchName || '-';

        const prContainer = document.getElementById('modalPullRequest');
        if (job.pullRequestUrl) {
            prContainer.innerHTML = `<a href="${job.pullRequestUrl}" target="_blank" style="color: var(--primary-color); font-weight: 600;">${job.pullRequestUrl}</a>`;
        } else {
            prContainer.innerText = 'None';
        }

        const errorContainer = document.getElementById('modalErrorContainer');
        const errorMessage = document.getElementById('modalErrorMessage');
        if (job.errorMessage) {
            errorContainer.classList.remove('hidden');
            errorMessage.innerText = job.errorMessage;
        } else {
            errorContainer.classList.add('hidden');
        }

        const stepsTbody = document.getElementById('modalStepsTableBody');
        if (stepsResponse.status === 'success' && stepsResponse.data && stepsResponse.data.length > 0) {
            stepsTbody.innerHTML = stepsResponse.data.map(step => {
                const duration = step.durationMs ? `${step.durationMs}ms` : '-';
                return `
                    <tr>
                        <td class="font-semibold text-sm">${step.stepType}</td>
                        <td>${renderStatusBadge(step.status)}</td>
                        <td class="text-sm">${escapeHtml(step.message || '-')}</td>
                        <td class="text-sm text-muted">${duration}</td>
                    </tr>
                `;
            }).join('');
        } else {
            stepsTbody.innerHTML = `<tr><td colspan="4" class="text-center text-muted">No steps recorded</td></tr>`;
        }

        document.getElementById('jobDetailModal').classList.remove('hidden');
    } catch (error) {
        showAlert(`Failed to fetch job details: ${error.message}`, 'danger');
    }
}

function closeModal() {
    const modal = document.getElementById('jobDetailModal');
    if (modal) {
        modal.classList.add('hidden');
    }
}

async function handleCreateJob(event) {
    event.preventDefault();
    const submitBtn = document.getElementById('submitBtn');
    const submitBtnText = document.getElementById('submitBtnText');
    const submitBtnSpinner = document.getElementById('submitBtnSpinner');

    const requestData = {
        title: document.getElementById('jobTitle').value.trim(),
        description: document.getElementById('jobDescription').value.trim(),
        ticketKey: document.getElementById('jiraIssueKey').value.trim() || null,
        repoUrl: document.getElementById('repoUrl').value.trim(),
        baseBranch: document.getElementById('baseBranch').value.trim() || 'main'
    };

    try {
        submitBtn.disabled = true;
        submitBtnText.classList.add('hidden');
        submitBtnSpinner.classList.remove('hidden');

        const response = await fetch('/api/jobs', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(requestData)
        });

        const apiResponse = await response.json();
        if (apiResponse.status === 'success') {
            showAlert(`Job #${apiResponse.data.jobId} created successfully. Agent dispatched!`, 'success');
            document.getElementById('createJobForm').reset();
            switchTab('jobs');
        } else {
            showAlert(`Failed to create job: ${apiResponse.message || 'Unknown error'}`, 'danger');
        }
    } catch (error) {
        showAlert(`Network error: ${error.message}`, 'danger');
    } finally {
        submitBtn.disabled = false;
        submitBtnText.classList.remove('hidden');
        submitBtnSpinner.classList.add('hidden');
    }
}

// ---------------------------------------------------------------------------
// Integrations Management (GitHub / Jira)
// ---------------------------------------------------------------------------

async function loadIntegrations() {
    try {
        const response = await fetch('/api/integration-settings');
        const apiResponse = await response.json();
        if (apiResponse.status === 'success' && apiResponse.data) {
            apiResponse.data.forEach(item => {
                if (item.type === 'GITHUB') {
                    if (item.settings) {
                        if (document.getElementById('githubOwner')) document.getElementById('githubOwner').value = item.settings.owner || '';
                        if (document.getElementById('githubRepo')) document.getElementById('githubRepo').value = item.settings.repo || '';
                    }
                } else if (item.type === 'JIRA') {
                    if (item.settings) {
                        if (document.getElementById('jiraUrl')) document.getElementById('jiraUrl').value = item.settings.url || '';
                        if (document.getElementById('jiraEmail')) document.getElementById('jiraEmail').value = item.settings.email || '';
                    }
                }
            });
        }
    } catch (error) {
        console.error('Failed to load integrations:', error);
    }
}

async function handleSaveIntegration(event, type) {
    event.preventDefault();
    let payload = {};

    if (type === 'GITHUB') {
        payload = {
            type: 'GITHUB',
            name: 'GitHub Cloud Integration',
            secret: document.getElementById('githubToken').value.trim(),
            settings: {
                owner: document.getElementById('githubOwner').value.trim(),
                repo: document.getElementById('githubRepo').value.trim()
            }
        };
    } else if (type === 'JIRA') {
        payload = {
            type: 'JIRA',
            name: 'Atlassian Jira Integration',
            secret: document.getElementById('jiraToken').value.trim(),
            settings: {
                url: document.getElementById('jiraUrl').value.trim(),
                email: document.getElementById('jiraEmail').value.trim()
            }
        };
    }

    try {
        const response = await fetch('/api/integration-settings', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const apiResponse = await response.json();
        if (apiResponse.status === 'success') {
            showAlert(`${type} settings saved successfully`, 'success');
        } else {
            showAlert(`Failed to save ${type} settings`, 'danger');
        }
    } catch (error) {
        showAlert(`Error saving integration: ${error.message}`, 'danger');
    }
}

// ---------------------------------------------------------------------------
// Notification Settings (Sidebar Connect & Configuration)
// ---------------------------------------------------------------------------

async function loadNotificationBadgeCount() {
    try {
        const response = await fetch('/api/notification-settings');
        const apiResponse = await response.json();
        const badge = document.getElementById('sidebarNotificationBadge');
        if (badge && apiResponse.status === 'success' && apiResponse.data) {
            const activeCount = apiResponse.data.filter(s => s.enabled).length;
            if (activeCount > 0) {
                badge.innerText = `${activeCount} Active`;
                badge.className = 'badge badge-success';
            } else {
                badge.innerText = 'Connect';
                badge.className = 'badge';
                badge.style.background = '#f3f4f6';
                badge.style.color = '#4b5563';
            }
        }
    } catch (error) {
        console.error('Error fetching notification count:', error);
    }
}

async function loadNotifications() {
    const tbody = document.getElementById('notificationsTableBody');
    if (!tbody) return;

    try {
        const response = await fetch('/api/notification-settings');
        const apiResponse = await response.json();

        loadNotificationBadgeCount();

        if (apiResponse.status !== 'success' || !apiResponse.data || apiResponse.data.length === 0) {
            tbody.innerHTML = `<tr><td colspan="5" class="text-center text-muted">No notification channels registered yet. Use the connect cards above to register a channel.</td></tr>`;
            return;
        }

        tbody.innerHTML = apiResponse.data.map(setting => {
            const statusBadge = setting.enabled
                ? `<span class="badge badge-success">Active</span>`
                : `<span class="badge" style="background: #e5e7eb; color: #4b5563;">Disabled</span>`;

            const toggleButtonText = setting.enabled ? 'Disable' : 'Enable';

            return `
                <tr>
                    <td class="font-semibold">${escapeHtml(setting.name)}</td>
                    <td><span class="badge" style="background: #f3f4f6; color: #111827;">${setting.type}</span></td>
                    <td class="text-sm font-mono text-muted">${escapeHtml(setting.webhookUrl || '-')}</td>
                    <td>${statusBadge}</td>
                    <td>
                        <div class="flex items-center gap-1">
                            <button class="btn btn-secondary btn-sm" onclick="testNotification(${setting.id})">
                                Test Send
                            </button>
                            <button class="btn btn-secondary btn-sm" onclick="toggleNotification(${setting.id})">
                                ${toggleButtonText}
                            </button>
                            <button class="btn btn-secondary btn-sm" style="color: var(--danger-color);" onclick="deleteNotification(${setting.id})">
                                Delete
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    } catch (error) {
        tbody.innerHTML = `<tr><td colspan="5" class="text-center" style="color: var(--danger-color);">Failed to load notifications: ${escapeHtml(error.message)}</td></tr>`;
    }
}

async function handleConnectQuickChannel(event, type) {
    event.preventDefault();

    let name = '';
    let endpoint = '';
    let extraSettings = {};

    if (type === 'DISCORD') {
        name = document.getElementById('discordChannelName').value.trim();
        endpoint = document.getElementById('discordWebhookUrl').value.trim();
    } else if (type === 'EMAIL') {
        name = document.getElementById('emailChannelName').value.trim();
        endpoint = document.getElementById('emailRecipient').value.trim();
        extraSettings = { recipientEmail: endpoint };
    }

    const payload = {
        type: type,
        name: name,
        webhookUrl: endpoint,
        enabled: true,
        extraSettings: extraSettings
    };

    try {
        const response = await fetch('/api/notification-settings', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const apiResponse = await response.json();
        if (apiResponse.status === 'success') {
            showAlert(`${type} channel '${name}' connected successfully!`, 'success');
            if (type === 'DISCORD') document.getElementById('connectDiscordForm').reset();
            if (type === 'EMAIL') document.getElementById('connectEmailForm').reset();
            loadNotifications();
        } else {
            showAlert(`Failed to connect ${type} channel`, 'danger');
        }
    } catch (error) {
        showAlert(`Error: ${error.message}`, 'danger');
    }
}

async function toggleNotification(id) {
    try {
        const response = await fetch(`/api/notification-settings/${id}/toggle`, {
            method: 'PATCH'
        });
        const apiResponse = await response.json();
        if (apiResponse.status === 'success') {
            showAlert(`Channel status updated`, 'success');
            loadNotifications();
        }
    } catch (error) {
        showAlert(`Error toggling channel: ${error.message}`, 'danger');
    }
}

async function testNotification(id) {
    try {
        showAlert(`Dispatching verification notification...`, 'success');
        const response = await fetch(`/api/notification-settings/${id}/test`, {
            method: 'POST'
        });
        const apiResponse = await response.json();
        if (apiResponse.status === 'success') {
            showAlert(`Test notification delivered successfully!`, 'success');
        } else {
            showAlert(`Failed to send test notification`, 'danger');
        }
    } catch (error) {
        showAlert(`Test notification failed: ${error.message}`, 'danger');
    }
}

async function deleteNotification(id) {
    if (!confirm('Are you sure you want to delete this notification channel?')) {
        return;
    }

    try {
        const response = await fetch(`/api/notification-settings/${id}`, {
            method: 'DELETE'
        });
        const apiResponse = await response.json();
        if (apiResponse.status === 'success') {
            showAlert(`Channel deleted successfully`, 'success');
            loadNotifications();
        }
    } catch (error) {
        showAlert(`Failed to delete channel: ${error.message}`, 'danger');
    }
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function renderStatusBadge(status) {
    if (!status) return `<span class="badge">Unknown</span>`;
    const normalized = status.toUpperCase();
    switch (normalized) {
        case 'SUCCESS':
            return `<span class="badge badge-success">Successful</span>`;
        case 'FAILED':
            return `<span class="badge badge-failed">Failed</span>`;
        case 'RUNNING':
            return `<span class="badge badge-running">Running</span>`;
        case 'PENDING':
            return `<span class="badge badge-pending">Queued</span>`;
        default:
            return `<span class="badge">${escapeHtml(status)}</span>`;
    }
}

function escapeHtml(text) {
    if (!text) return '';
    return String(text)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}
