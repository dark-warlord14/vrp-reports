/* VRP Dashboard UI Components */

const Components = {
    severityClass(severity) {
        if (!severity) return 'unknown';
        return severity.toLowerCase().replace(/[^a-z0-9-]/g, '-');
    },

    severityBadge(severity) {
        // Tones come from the shared design (.sd-badge). S4 and unknown stay grey.
        const tones = { 's0-critical': 'critical', 's1-high': 'high', 's2-medium': 'medium', 's3-low': 'low' };
        const tone = tones[this.severityClass(severity)] || 'none';
        return `<span class="sd-badge" data-tone="${tone}">${severity || 'Unknown'}</span>`;
    },

    statusBadge(status) {
        return `<span class="sd-badge" data-tone="plain">${status || 'Unknown'}</span>`;
    },

    bountyBadge(amount) {
        if (amount == null) return '<span class="bounty-badge">Confirmed</span>';
        return `<span class="bounty-badge">$${amount.toLocaleString()}</span>`;
    },

    formatDate(dateStr) {
        if (!dateStr) return 'N/A';
        return dateStr.substring(0, 10);
    },

    formatSize(bytes) {
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    },

    fileIcon(mime) {
        if (!mime) return '&#128196;';
        if (mime.startsWith('image/')) return '&#128247;';
        if (mime.startsWith('video/')) return '&#127909;';
        if (mime.startsWith('text/html')) return '&#127760;';
        if (mime.includes('diff') || mime.includes('patch')) return '&#128203;';
        if (mime.includes('python') || mime.includes('javascript')) return '&#128187;';
        return '&#128196;';
    },

    statCard(label, value) {
        return `
            <div class="stat-card sd-stat">
                <div class="stat-value sd-stat-value">${value}</div>
                <div class="stat-label sd-stat-label">${label}</div>
            </div>`;
    },

    metadataItem(label, value) {
        return `
            <div class="metadata-item">
                <div class="meta-label">${label}</div>
                <div class="meta-value">${value}</div>
            </div>`;
    },

    attachmentCard(att, issueId) {
        const icon = this.fileIcon(att.mime_type);
        const size = this.formatSize(att.size_bytes || 0);
        const isStatic = window.App?.deployMode === 'static';
        // In static deploy, local files aren't available — link to issue tracker instead
        const href = isStatic
            ? this.safeUrl(att.url)
            : (att.local_path ? `/data/issues/${issueId}/${att.local_path}` : this.safeUrl(att.url));
        const name = this.escapeHtml(att.filename || 'unknown');
        const mime = this.escapeHtml(att.mime_type || '');
        const externalHint = isStatic ? ' &#8599;' : '';
        return `
            <a class="attachment-card" href="${href}" target="_blank" rel="noopener">
                <span class="attachment-icon">${icon}</span>
                <span class="attachment-info">
                    <span class="att-name">${name}${externalHint}</span>
                    <br><span class="att-meta">${mime} &middot; ${size}</span>
                </span>
            </a>`;
    },

    inlinePreview(att, issueId) {
        // Inline previews are only available in local mode (files not deployed in static mode)
        if (window.App?.deployMode === 'static') return '';

        const src = att.local_path
            ? `/data/issues/${issueId}/${att.local_path}`
            : this.safeUrl(att.url);
        if (!src || src === '#') return '';

        const mime = att.mime_type || '';
        const alt = this.escapeHtml(att.filename || '');
        if (mime.startsWith('image/')) {
            return `<div class="inline-preview"><img src="${src}" alt="${alt}" loading="lazy"></div>`;
        }
        if (mime.startsWith('video/')) {
            return `<div class="inline-preview"><video src="${src}" controls preload="metadata"></video></div>`;
        }
        return '';
    },

    timelineEntry(update) {
        const isBounty = update.is_bounty_award;
        const cls = isBounty ? 'timeline-entry bounty-entry' : 'timeline-entry';
        const date = this.formatDate(update.timestamp);
        const author = update.author || 'Unknown';
        const text = this.escapeHtml(update.text_plain || '');

        return `
            <div class="${cls}">
                <div class="timeline-header">
                    <span class="timeline-author">${author}</span>
                    <span>${date}</span>
                </div>
                <div class="timeline-text">${text}</div>
            </div>`;
    },

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    },

    escapeAttr(text) {
        return this.escapeHtml(text).replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    },

    // Allow only https:// and http:// URLs to prevent javascript: injection
    safeUrl(url) {
        if (!url) return '#';
        const lower = url.trim().toLowerCase();
        if (lower.startsWith('https://') || lower.startsWith('http://')) return url;
        return '#';
    },

    // Same boxes and heights as the loaded list, so nothing moves when the data arrives.
    listSkeleton() {
        const skCard = () => `<div class="stat-card sd-stat"><div class="skeleton-line" style="width:55%;height:29px"></div><div class="skeleton-line" style="width:40%;height:18px"></div></div>`;
        const skRow = () => `<tr>${[1,2,3,4,5,6].map(() => `<td><div class="skeleton-line" style="width:80%;height:21px"></div></td>`).join('')}</tr>`;
        return `
            <h1>Reports</h1>
            <div class="stats-bar sd-stats">${[1,2,3,4].map(skCard).join('')}</div>
            <div class="filters"><div class="skeleton-line" style="width:100%;height:38px"></div></div>
            <div class="result-count">Loading reports…</div>
            <div class="table-wrapper sd-table-wrap">
                <table class="report-table sd-table" style="opacity:0.5">
                    <thead><tr><th>&nbsp;</th></tr></thead>
                    <tbody>${Array.from({ length: 14 }, skRow).join('')}</tbody>
                </table>
            </div>`;
    },

    pagination(currentPage, totalPages, onPageChange) {
        const container = document.createElement('div');
        container.className = 'pagination';

        const prevBtn = document.createElement('button');
        prevBtn.className = 'outline small sd-btn-quiet';
        prevBtn.textContent = 'Prev';
        prevBtn.disabled = currentPage <= 1;
        prevBtn.onclick = () => onPageChange(currentPage - 1);

        const info = document.createElement('span');
        info.className = 'page-info';
        info.textContent = `Page ${currentPage} of ${totalPages}`;

        const nextBtn = document.createElement('button');
        nextBtn.className = 'outline small sd-btn-quiet';
        nextBtn.textContent = 'Next';
        nextBtn.disabled = currentPage >= totalPages;
        nextBtn.onclick = () => onPageChange(currentPage + 1);

        container.append(prevBtn, info, nextBtn);
        return container;
    },
};
