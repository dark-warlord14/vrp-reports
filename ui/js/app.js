/* VRP Dashboard - Main Application */

const App = {
    data: [],
    stats: null,
    md: null,
    deployMode: 'local',
    loadError: null,
    _debounceTimer: null,
    currentSort: { field: 'created_date', dir: 'desc' },
    currentPage: 1,
    pageSize: 50,
    filters: { search: '', year: '', severity: '', status: '' },
    chartInstances: {},

    escapeAttr(text) {
        if (Components.escapeAttr) return Components.escapeAttr(text);
        return Components.escapeHtml(text).replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    },

    async init() {
        this.md = window.markdownit({ html: false, linkify: true, breaks: true });
        this.deployMode = document.querySelector('meta[name="vrp-deploy-mode"]')?.content || 'local';
        // The build stamps the data with a version, so a browser never reuses data from an older deploy.
        const dv = document.querySelector('meta[name="vrp-data-version"]')?.content;
        this.dataVersion = dv ? `?v=${encodeURIComponent(dv)}` : '';
        const year = document.querySelector('[data-year]');
        if (year) year.textContent = new Date().getFullYear();

        // Show skeleton while loading
        document.getElementById('app').innerHTML = Components.listSkeleton();

        await this.loadData();
        window.addEventListener('hashchange', () => this.route());
        this.route();
    },

    async loadData() {
        try {
            const [indexRes, statsRes] = await Promise.all([
                fetch('/data/index.json' + this.dataVersion),
                fetch('/data/stats.json' + this.dataVersion),
            ]);
            if (!indexRes.ok) throw new Error(`Failed to load index (HTTP ${indexRes.status})`);
            this.data = await indexRes.json();
            if (statsRes.ok) this.stats = await statsRes.json();
        } catch (e) {
            console.error('Failed to load data:', e);
            this.loadError = e.message || 'Failed to load data';
        }
    },

    renderError() {
        document.getElementById('app').innerHTML = `
            <div class="error-banner">
                <strong>Failed to load dashboard data</strong>
                <p>${Components.escapeHtml(this.loadError)}</p>
                <button onclick="App.retryLoad()">Retry</button>
            </div>
        `;
    },

    async retryLoad() {
        this.loadError = null;
        document.getElementById('app').innerHTML = Components.listSkeleton();
        await this.loadData();
        this.route();
    },

    route() {
        if (this.loadError) {
            this.renderError();
            return;
        }

        const hash = location.hash || '#/';
        const isListView = hash === '#/' || hash.startsWith('#/?');

        // Update nav active state
        document.querySelectorAll('.sd-tabs a[data-nav]').forEach(el => {
            const on = (hash.startsWith('#/stats') && el.dataset.nav === 'stats') ||
                (isListView && el.dataset.nav === 'list') ||
                (hash.startsWith('#/report/') && el.dataset.nav === 'list');
            if (on) el.setAttribute('aria-current', 'page'); else el.removeAttribute('aria-current');
        });
        this.setTitle(hash.startsWith('#/stats') ? 'Stats' : '');

        if (hash.startsWith('#/report/')) {
            const id = hash.split('/')[2];
            this.showReport(id);
        } else if (hash.startsWith('#/stats')) {
            this.showStats();
        } else {
            // URL is source of truth — parse state before rendering
            this.parseState(hash);
            this.showList();
        }
    },

    // Browser tab title: "<page> · Chromium VRP archive", or the site title on the list.
    setTitle(page) {
        const site = 'Chromium VRP archive';
        document.title = page ? `${page} · ${site}` : `${site} · Shantanu Ghumade`;
    },

    // A click anywhere on a row opens it. A click on the link itself, or with a modifier key, is left to the browser.
    rowClick(event, href) {
        if (event.target.closest('a') || event.metaKey || event.ctrlKey || event.shiftKey) return;
        location.hash = href;
    },

    // Parse filter/sort/page from URL hash: #/?q=v8&year=2024&sort=bounty_amount:desc&page=2
    parseState(hash) {
        // Reset to defaults first so navigating back to #/ clears filters
        this.filters = { search: '', year: '', severity: '', status: '' };
        this.currentSort = { field: 'created_date', dir: 'desc' };
        this.currentPage = 1;

        const qIndex = hash.indexOf('?');
        if (qIndex === -1) return;

        const params = new URLSearchParams(hash.slice(qIndex + 1));
        if (params.has('q'))        this.filters.search   = params.get('q');
        if (params.has('year'))     this.filters.year     = params.get('year');
        if (params.has('severity')) this.filters.severity = params.get('severity');
        if (params.has('status'))   this.filters.status   = params.get('status');
        if (params.has('sort')) {
            const [field, dir] = params.get('sort').split(':');
            if (field && (dir === 'asc' || dir === 'desc')) {
                this.currentSort = { field, dir };
            }
        }
        if (params.has('page')) {
            const p = parseInt(params.get('page'), 10);
            if (!isNaN(p) && p > 0) this.currentPage = p;
        }
    },

    // Serialize current state to URL hash string
    serializeState() {
        const params = new URLSearchParams();
        if (this.filters.search)   params.set('q',        this.filters.search);
        if (this.filters.year)     params.set('year',     this.filters.year);
        if (this.filters.severity) params.set('severity', this.filters.severity);
        if (this.filters.status)   params.set('status',   this.filters.status);
        const isDefaultSort = this.currentSort.field === 'created_date' && this.currentSort.dir === 'desc';
        if (!isDefaultSort) params.set('sort', `${this.currentSort.field}:${this.currentSort.dir}`);
        if (this.currentPage > 1) params.set('page', this.currentPage);
        const qs = params.toString();
        return qs ? `#/?${qs}` : '#/';
    },

    updateHash() {
        history.replaceState(null, '', this.serializeState());
    },

    // === LIST VIEW ===
    showList(options = {}) {
        const app = document.getElementById('app');
        const activeSearch = document.activeElement?.classList?.contains('search-box')
            ? {
                selectionStart: document.activeElement.selectionStart,
                selectionEnd: document.activeElement.selectionEnd,
            }
            : null;
        const filtered = this.getFilteredData();
        const sorted = this.getSortedData(filtered);
        const totalPages = Math.max(1, Math.ceil(sorted.length / this.pageSize));
        if (this.currentPage > totalPages) this.currentPage = totalPages;
        const pageData = sorted.slice(
            (this.currentPage - 1) * this.pageSize,
            this.currentPage * this.pageSize
        );

        const totalBounty = filtered.reduce((s, r) => s + (r.bounty_amount || 0), 0);
        const years = [...new Set(this.data.map(r => r.year).filter(Boolean))].sort((a, b) => b - a);
        const severities = [...new Set(this.data.map(r => r.severity).filter(Boolean))].sort();
        const statuses = [...new Set(this.data.map(r => r.status).filter(Boolean))].sort();

        // Faceted counts for each filter, reflecting the search + other facets.
        const yearCounts = this.facetCounts('year');
        const sevCounts = this.facetCounts('severity');
        const statusCounts = this.facetCounts('status');
        const terms = this.searchTerms();

        const hasActiveFilters = this.filters.search || this.filters.year ||
            this.filters.severity || this.filters.status;

        const startIdx = (this.currentPage - 1) * this.pageSize + 1;
        const endIdx = Math.min(this.currentPage * this.pageSize, sorted.length);
        const resultCount = sorted.length > 0
            ? `Showing ${startIdx}–${endIdx} of ${sorted.length} report${sorted.length !== 1 ? 's' : ''}`
            : 'No reports match your filters.';

        app.innerHTML = `
            <h1 class="sd-h1">Reports</h1>
            <div class="stats-bar sd-stats">
                ${Components.statCard('Total Reports', filtered.length)}
                ${Components.statCard('Total Bounty', '$' + Math.round(totalBounty).toLocaleString())}
                ${Components.statCard('Avg Bounty',
                    '$' + (filtered.length
                        ? Math.round(totalBounty / (filtered.filter(r => r.bounty_amount).length || 1)).toLocaleString()
                        : '0')
                )}
                ${Components.statCard('With Attachments',
                    filtered.filter(r => r.attachment_count > 0).length
                )}
            </div>

            <div class="filters">
                <input type="search" class="search-box sd-field"
                    placeholder="Search ID, title, component, CVE, reporter…"
                    aria-label="Search reports"
                    value="${this.escapeAttr(this.filters.search)}"
                    oninput="App.onFilterDebounced('search', this.value)">
                <select class="sd-field" aria-label="Filter by year" onchange="App.onFilter('year', this.value)">
                    <option value="">All Years (${this.data.length})</option>
                    ${years.map(y => `<option value="${y}" ${this.filters.year == y ? 'selected' : ''}>${y} (${yearCounts.get(String(y)) || 0})</option>`).join('')}
                </select>
                <select class="sd-field" aria-label="Filter by severity" onchange="App.onFilter('severity', this.value)">
                    <option value="">All Severities</option>
                    ${severities.map(s => `<option value="${s}" ${this.filters.severity === s ? 'selected' : ''}>${Components.escapeHtml(s)} (${sevCounts.get(s) || 0})</option>`).join('')}
                </select>
                <select class="sd-field" aria-label="Filter by status" onchange="App.onFilter('status', this.value)">
                    <option value="">All Statuses</option>
                    ${statuses.map(s => `<option value="${s}" ${this.filters.status === s ? 'selected' : ''}>${Components.escapeHtml(s)} (${statusCounts.get(s) || 0})</option>`).join('')}
                </select>
                ${hasActiveFilters ? `<button class="sd-btn-quiet" onclick="App.clearFilters()">Clear filters</button>` : ''}
                <button class="sd-btn-quiet" onclick="App.exportCSV()" title="Export filtered results as CSV">Export CSV</button>
            </div>

            <div class="result-count">${resultCount}</div>

            <div class="table-wrapper sd-table-wrap">
                <table class="report-table sd-table" role="grid">
                    <thead>
                        <tr>
                            ${this.thSortable('id', 'ID', 'col-id')}
                            ${this.thSortable('title', 'Title', 'col-title')}
                            ${this.thSortable('severity', 'Severity', 'col-severity')}
                            ${this.thSortable('bounty_amount', 'Bounty', 'col-bounty')}
                            ${this.thSortable('status', 'Status', 'col-status')}
                            ${this.thSortable('created_date', 'Date', 'col-date')}
                        </tr>
                    </thead>
                    <tbody>
                        ${pageData.length === 0
                            ? '<tr><td colspan="6" style="text-align:center;padding:3rem 0;color:var(--fg-muted);font-family:var(--mono);letter-spacing:.08em;">No reports match your filters.</td></tr>'
                            : ''}
                        ${pageData.map(r => `
                            <tr data-href="#/report/${r.id}" onclick="App.rowClick(event, '#/report/${r.id}')">
                                <td class="col-id sd-num"><code>${this.highlight(r.id || '', terms)}</code></td>
                                <td class="col-title"><a class="sd-rowlink" href="#/report/${r.id}">${this.highlight(r.title || 'Untitled', terms)}</a></td>
                                <td class="col-severity">${Components.severityBadge(r.severity)}</td>
                                <td class="col-bounty">${Components.bountyBadge(r.bounty_amount)}</td>
                                <td class="col-status">${Components.statusBadge(r.status)}</td>
                                <td class="col-date sd-num">${Components.formatDate(r.created_date)}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
            <div id="pagination"></div>
        `;

        if (totalPages > 1) {
            document.getElementById('pagination').appendChild(
                Components.pagination(this.currentPage, totalPages, (p) => {
                    this.currentPage = p;
                    this.updateHash();
                    this.showList();
                })
            );
        }

        if (options.restoreSearchFocus && activeSearch) {
            const searchBox = app.querySelector('.search-box');
            if (searchBox) {
                searchBox.focus();
                const end = searchBox.value.length;
                const start = Math.min(activeSearch.selectionStart ?? end, end);
                const finish = Math.min(activeSearch.selectionEnd ?? start, end);
                searchBox.setSelectionRange(start, finish);
            }
        }
    },

    thSortable(field, label, cls) {
        const sorted = this.currentSort.field === field;
        const arrow = sorted ? (this.currentSort.dir === 'asc' ? '&#9650;' : '&#9660;') : '&#8597;';
        const ariaSort = sorted ? (this.currentSort.dir === 'asc' ? 'ascending' : 'descending') : 'none';
        return `<th class="sortable ${cls} ${sorted ? 'sorted' : ''}"
            onclick="App.onSort('${field}')"
            aria-sort="${ariaSort}">
            ${label}<span class="sort-arrow">${arrow}</span>
        </th>`;
    },

    onSort(field) {
        if (this.currentSort.field === field) {
            this.currentSort.dir = this.currentSort.dir === 'asc' ? 'desc' : 'asc';
        } else {
            this.currentSort = { field, dir: this.defaultSortDir(field) };
        }
        this.currentPage = 1;
        this.updateHash();
        this.showList();
    },

    onFilter(key, value) {
        this.filters[key] = value;
        this.currentPage = 1;
        this.updateHash();
        this.showList();
    },

    onFilterDebounced(key, value) {
        this.filters[key] = value;
        this.currentPage = 1;
        clearTimeout(this._debounceTimer);
        this._debounceTimer = setTimeout(() => {
            this.updateHash();
            this.showList({ restoreSearchFocus: key === 'search' });
        }, 150);
    },

    clearFilters() {
        this.filters = { search: '', year: '', severity: '', status: '' };
        this.currentPage = 1;
        this.updateHash();
        this.showList();
    },

    exportCSV() {
        const filtered = this.getSortedData(this.getFilteredData());
        const header = ['ID', 'Title', 'Severity', 'Bounty', 'Status', 'Date', 'URL'];
        const rows = filtered.map(r => [
            r.id || '',
            (r.title || '').replace(/"/g, '""'),
            r.severity || '',
            r.bounty_amount || '',
            r.status || '',
            (r.created_date || '').substring(0, 10),
            r.url || '',
        ].map(v => `"${v}"`).join(','));

        const csv = [header.join(','), ...rows].join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'vrp-reports.csv';
        a.click();
        URL.revokeObjectURL(url);
    },

    // --- Search ---
    // Multi-term AND search across id, title, component, severity, status,
    // reporter and CVE IDs. (reporter/cve_ids are present once the index has
    // been rebuilt; matching degrades gracefully when they're absent.)
    searchTerms() {
        return (this.filters.search || '').toLowerCase().split(/\s+/).filter(Boolean);
    },

    searchHaystack(r) {
        const cve = Array.isArray(r.cve_ids) ? r.cve_ids.join(' ') : (r.cve_ids || '');
        return [r.id, r.title, r.component, r.severity, r.status, r.reporter, cve]
            .filter(Boolean).join('  ').toLowerCase();
    },

    matchesSearch(r) {
        const terms = this.searchTerms();
        if (!terms.length) return true;
        const hay = this.searchHaystack(r);
        return terms.every(t => hay.includes(t));
    },

    // Relevance score so the most pertinent reports rise to the top when searching.
    searchScore(r) {
        const terms = this.searchTerms();
        if (!terms.length) return 0;
        const title = (r.title || '').toLowerCase();
        const id    = (r.id || '').toLowerCase();
        const comp  = (r.component || '').toLowerCase();
        const rep   = (r.reporter || '').toLowerCase();
        const cve   = (Array.isArray(r.cve_ids) ? r.cve_ids.join(' ') : (r.cve_ids || '')).toLowerCase();
        let score = 0;
        for (const t of terms) {
            if (id === t) score += 10; else if (id.includes(t)) score += 4;
            if (title.includes(t)) score += title.startsWith(t) ? 6 : 4;
            if (cve.includes(t))  score += 5;
            if (comp.includes(t)) score += 2;
            if (rep.includes(t))  score += 2;
        }
        return score;
    },

    // Count of reports per value for a facet, honoring the search and every
    // OTHER active facet (so counts reflect what selecting this value yields).
    facetCounts(field) {
        const counts = new Map();
        for (const r of this.data) {
            if (!this.matchesSearch(r)) continue;
            if (field !== 'year'     && this.filters.year     && r.year != this.filters.year) continue;
            if (field !== 'severity' && this.filters.severity && r.severity !== this.filters.severity) continue;
            if (field !== 'status'   && this.filters.status   && r.status !== this.filters.status) continue;
            const v = String(r[field] ?? '');
            if (!v) continue;
            counts.set(v, (counts.get(v) || 0) + 1);
        }
        return counts;
    },

    // Escape text, then wrap search-term matches in <mark> for highlighting.
    highlight(text, terms) {
        const safe = Components.escapeHtml(text || '');
        if (!terms || !terms.length) return safe;
        const pattern = terms
            .map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
            .filter(Boolean)
            .join('|');
        if (!pattern) return safe;
        try {
            return safe.replace(new RegExp(`(${pattern})`, 'gi'), '<mark>$1</mark>');
        } catch {
            return safe;
        }
    },

    getFilteredData() {
        return this.data.filter(r => {
            if (!this.matchesSearch(r)) return false;
            if (this.filters.year && r.year != this.filters.year) return false;
            if (this.filters.severity && r.severity !== this.filters.severity) return false;
            if (this.filters.status && r.status !== this.filters.status) return false;
            return true;
        });
    },

    getSortedData(data) {
        const { field, dir } = this.currentSort;
        // When searching with the default sort, order by relevance first.
        const isDefaultSort = field === 'created_date' && dir === 'desc';
        if (this.searchTerms().length && isDefaultSort) {
            return [...data].sort((a, b) => {
                const d = this.searchScore(b) - this.searchScore(a);
                if (d) return d;
                return String(b.created_date || '').localeCompare(String(a.created_date || ''));
            });
        }
        const mult = dir === 'asc' ? 1 : -1;
        return [...data].sort((a, b) => {
            let va = this.sortValue(a, field), vb = this.sortValue(b, field);
            if (va == null) va = '';
            if (vb == null) vb = '';
            if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * mult;
            return String(va).localeCompare(String(vb)) * mult;
        });
    },

    defaultSortDir(field) {
        return ['bounty_amount', 'created_date', 'id'].includes(field) ? 'desc' : 'asc';
    },

    sortValue(row, field) {
        const value = row[field];
        if (field === 'created_date') {
            const timestamp = Date.parse(value || '');
            return Number.isNaN(timestamp) ? 0 : timestamp;
        }
        if (field === 'id') {
            const numericId = Number(value);
            return Number.isNaN(numericId) ? value : numericId;
        }
        return value;
    },

    // === REPORT DETAIL VIEW ===
    async showReport(id) {
        const app = document.getElementById('app');
        app.innerHTML = '<p aria-busy="true">Loading report...</p>';

        try {
            const fetches = [
                fetch(`/data/issues/${id}/report.json${this.dataVersion}`),
                fetch(`/data/issues/${id}/report.md${this.dataVersion}`),
            ];
            // raw_updates.json is not deployed in static mode (Cloudflare Pages)
            if (this.deployMode !== 'static') {
                fetches.push(fetch(`/data/issues/${id}/raw_updates.json`));
            }

            const results = await Promise.all(fetches);
            const [reportRes, mdRes] = results;
            const updatesRes = results[2] || null;

            if (!reportRes.ok) {
                app.innerHTML = `<p>Report ${Components.escapeHtml(id)} not found.</p><a href="#/">Back to list</a>`;
                return;
            }

            const report = await reportRes.json();
            const mdContent = mdRes.ok ? await mdRes.text() : null;
            let updates = [];

            if (updatesRes?.ok) {
                try {
                    const raw = await updatesRes.json();
                    updates = this.parseRawUpdates(raw, id);
                } catch (e) { /* ignore parse errors */ }
            }

            this.renderReport(report, mdContent, updates);

        } catch (e) {
            console.error('Error loading report:', e);
            app.innerHTML = `
                <div class="error-banner">
                    <strong>Error loading report</strong>
                    <p>${Components.escapeHtml(e.message)}</p>
                    <a href="#/">Back to list</a>
                </div>`;
        }
    },

    parseRawUpdates(raw, issueId) {
        try {
            const list = raw[0][1][0];
            if (!Array.isArray(list)) return [];
            return list.map((entry, idx) => {
                const author = entry?.[0]?.[1] || 'Unknown';
                const epoch = entry?.[1]?.[0];
                const timestamp = epoch ? new Date(epoch * 1000).toISOString() : null;
                const text_plain = entry?.[2]?.[0] || '';
                const is_bounty = text_plain.toLowerCase().includes('decided to award you');
                return { index: idx, author, timestamp, text_plain, is_bounty_award: is_bounty };
            }).filter(u => u.text_plain.trim());
        } catch (e) {
            return [];
        }
    },

    // report.md starts with the title and a table of the same fields shown above the report.
    // Drop both, so the page does not say everything twice.
    stripReportHeader(md) {
        const lines = md.replace(/\r\n/g, '\n').split('\n');
        let i = 0;
        while (i < lines.length && !lines[i].trim()) i++;
        if (!/^#\s/.test(lines[i] || '')) return md;
        i++;
        while (i < lines.length && !lines[i].trim()) i++;
        if (!/^\|/.test(lines[i] || '')) return lines.slice(i).join('\n');
        while (i < lines.length && /^\|/.test(lines[i])) i++;
        return lines.slice(i).join('\n');
    },

    renderReport(report, mdContent, updates) {
        const app = document.getElementById('app');
        this.setTitle(report.title || `Report ${report.id}`);
        const attachments = report.attachments || [];
        const isStatic = this.deployMode === 'static';

        const metaItems = [
            Components.metadataItem('Status', Components.statusBadge(report.status)),
            Components.metadataItem('Severity', Components.severityBadge(report.severity)),
            Components.metadataItem('Priority', Components.escapeHtml(report.priority || 'Unknown')),
            Components.metadataItem('Bounty', Components.bountyBadge(report.bounty_amount)),
            Components.metadataItem('Component', Components.escapeHtml(report.component || 'Unknown')),
            Components.metadataItem('Reporter', Components.escapeHtml(report.reporter || 'Unknown')),
        ];
        if (report.assignee)          metaItems.push(Components.metadataItem('Assignee', Components.escapeHtml(report.assignee)));
        if (report.chrome_version)    metaItems.push(Components.metadataItem('Chrome Version', Components.escapeHtml(report.chrome_version)));
        if (report.os_platforms?.length) metaItems.push(Components.metadataItem('Platforms', Components.escapeHtml(report.os_platforms.join(', '))));
        if (report.cve_ids?.length)   metaItems.push(Components.metadataItem('CVE IDs', Components.escapeHtml(report.cve_ids.join(', '))));
        if (report.created_date)      metaItems.push(Components.metadataItem('Created', Components.formatDate(report.created_date)));
        if (report.update_count)      metaItems.push(Components.metadataItem('Updates', report.update_count));

        let descriptionHtml = '';
        if (mdContent) {
            descriptionHtml = this.md.render(this.stripReportHeader(mdContent));
        } else {
            descriptionHtml = `<pre>${Components.escapeHtml(report.description_snippet || 'No description available.')}</pre>`;
        }

        // Inline previews only available in local mode (static mode lacks downloaded files)
        const previews = isStatic ? '' : attachments
            .filter(a => a.mime_type?.startsWith('image/') || a.mime_type?.startsWith('video/'))
            .map(a => Components.inlinePreview(a, report.id))
            .join('');

        const attCards = attachments.map(a => Components.attachmentCard(a, report.id)).join('');

        // Timeline only available when raw_updates.json was fetched (local mode)
        const showTimeline = !isStatic && updates.length > 1;
        const timelineHtml = showTimeline
            ? updates.slice(1).map(u => Components.timelineEntry(u)).join('')
            : '';

        app.innerHTML = `
            <div class="report-detail sd-detail">
                <a href="#/" class="sd-back">Back to reports</a>

                <div class="report-header">
                    <h1 class="sd-h1">${Components.escapeHtml(report.title || 'Untitled')}</h1>
                    <a class="sd-link" href="${Components.safeUrl(report.url)}" target="_blank" rel="noopener">View on the Chromium issue tracker</a>
                </div>

                <dl class="sd-meta">${metaItems.join('')}</dl>

                                <div class="markdown-content sd-prose">${descriptionHtml}</div>

                ${previews ? `<h2>Previews</h2>${previews}` : ''}

                ${attachments.length ? `
                    <div class="attachments-section">
                        <h2>Attachments (${attachments.length})</h2>
                        <div class="attachment-grid">${attCards}</div>
                    </div>
                ` : ''}

                ${showTimeline ? `
                    <h2>Timeline (${updates.length - 1} comments)</h2>
                    <div class="timeline">${timelineHtml}</div>
                ` : ''}

                <hr>
                <div class="detail-files">
                    <a href="/data/issues/${report.id}/report.json" class="sd-btn-quiet">report.json</a>
                    ${report.has_markdown !== false ? `<a href="/data/issues/${report.id}/report.md" class="sd-btn-quiet">report.md</a>` : ''}
                    ${!isStatic ? `<a href="/data/issues/${report.id}/raw_updates.json" class="sd-btn-quiet">raw_updates.json</a>` : ''}
                </div>
            </div>
        `;
    },

    // === STATS VIEW ===
    showStats() {
        const app = document.getElementById('app');

        if (!this.stats) {
            app.innerHTML = '<p>No statistics available. Run <code>vrp update</code> to generate.</p>';
            return;
        }

        const s = this.stats;

        app.innerHTML = `
            <h1 class="sd-h1">Stats</h1>
            <div class="stats-bar sd-stats">
                ${Components.statCard('Total Reports', s.total_reports)}
                ${Components.statCard('Total Bounty', '$' + Math.round(s.total_bounty || 0).toLocaleString())}
                ${Components.statCard('Avg Bounty', '$' + Math.round(s.avg_bounty || 0).toLocaleString())}
            </div>

            <div class="sd-charts">
                <section class="sd-chart"><h2 class="sd-chart-title">Reports by Year</h2><div class="sd-chart-body"><canvas id="chartYear"></canvas></div></section>
                <section class="sd-chart"><h2 class="sd-chart-title">Bounty by Year ($)</h2><div class="sd-chart-body"><canvas id="chartBountyYear"></canvas></div></section>
                <section class="sd-chart"><h2 class="sd-chart-title">Severity Distribution</h2><div class="sd-chart-body"><canvas id="chartSeverity"></canvas></div></section>
                <section class="sd-chart"><h2 class="sd-chart-title">Bounty Distribution</h2><div class="sd-chart-body"><canvas id="chartBountyHist"></canvas></div></section>
                <section class="sd-chart"><h2 class="sd-chart-title">Top Components</h2><div class="sd-chart-body"><canvas id="chartComponents"></canvas></div></section>
                <section class="sd-chart"><h2 class="sd-chart-title">Status Distribution</h2><div class="sd-chart-body"><canvas id="chartStatus"></canvas></div></section>
            </div>

            ${s.top_bounties?.length ? `
                <h2 class="section-title">Top bounties</h2>
                <div class="sd-table-wrap"><table class="sd-table">
                    <thead>
                        <tr>
                            <th class="rank">#</th>
                            <th>Title</th>
                            <th>Severity</th>
                            <th>Bounty</th>
                            <th>Year</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${s.top_bounties.map((b, i) => `
                            <tr data-href="#/report/${b.id}" onclick="App.rowClick(event, '#/report/${b.id}')">
                                <td class="rank sd-num">${i + 1}</td>
                                <td><a class="sd-rowlink" href="#/report/${b.id}">${Components.escapeHtml(b.title || '')}</a></td>
                                <td>${Components.severityBadge(b.severity)}</td>
                                <td>${Components.bountyBadge(b.bounty_amount)}</td>
                                <td class="sd-num">${b.year || 'N/A'}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table></div>
            ` : ''}
        `;

        requestAnimationFrame(() => this.renderCharts(s));
    },

    renderCharts(s) {
        Object.values(this.chartInstances).forEach(c => c.destroy());
        this.chartInstances = {};

        // Colors come from the shared design tokens, so the charts follow the theme.
        const c = (name) => getComputedStyle(document.documentElement).getPropertyValue('--sd-' + name).trim();
        Chart.defaults.color = c('muted');
        Chart.defaults.borderColor = c('border');
        Chart.defaults.font.family = "'Geist', -apple-system, sans-serif";
        Chart.defaults.font.size = 11;
        Chart.defaults.maintainAspectRatio = false;
        Chart.defaults.plugins.legend.position = 'bottom';
        Chart.defaults.plugins.legend.labels.boxWidth = 10;
        Chart.defaults.plugins.legend.labels.boxHeight = 10;

        const palette = {
            primary: c('accent'),
            red:     c('sev-critical'),
            orange:  c('sev-high'),
            blue:    c('sev-medium'),
            green:   c('sev-low'),
            gray:    c('border-strong'),
            text:    c('text'),
            muted:   c('muted'),
        };

        if (s.by_year) {
            const years = Object.keys(s.by_year).sort();
            this.chartInstances.year = new Chart(document.getElementById('chartYear'), {
                type: 'bar',
                data: {
                    labels: years,
                    datasets: [{
                        label: 'Reports',
                        data: years.map(y => s.by_year[y].count),
                        backgroundColor: palette.primary,
                        borderRadius: 4,
                        borderSkipped: false,
                    }]
                },
                options: {
                    responsive: true,
                    plugins: { legend: { display: false } },
                    onClick: (evt, elements) => {
                        if (elements.length > 0) {
                            const year = years[elements[0].index];
                            location.hash = `#/?year=${year}`;
                        }
                    },
                },
            });

            this.chartInstances.bountyYear = new Chart(document.getElementById('chartBountyYear'), {
                type: 'bar',
                data: {
                    labels: years,
                    datasets: [{
                        label: 'Bounty ($)',
                        data: years.map(y => s.by_year[y].total_bounty),
                        backgroundColor: palette.primary,
                        borderRadius: 4,
                        borderSkipped: false,
                    }]
                },
                options: { responsive: true, plugins: { legend: { display: false } } },
            });
        }

        if (s.by_severity) {
            const sevLabels = Object.keys(s.by_severity);
            const sevColors = sevLabels.map(l => {
                if (l.includes('Critical')) return palette.red;
                if (l.includes('High'))     return palette.orange;
                if (l.includes('Medium'))   return palette.blue;
                if (l.includes('Low'))      return palette.green;
                return palette.gray;
            });
            this.chartInstances.severity = new Chart(document.getElementById('chartSeverity'), {
                type: 'doughnut',
                data: {
                    labels: sevLabels,
                    datasets: [{ data: Object.values(s.by_severity), backgroundColor: sevColors, borderColor: c('bg'), borderWidth: 2 }]
                },
                options: { responsive: true },
            });
        }

        if (s.bounty_histogram) {
            this.chartInstances.bountyHist = new Chart(document.getElementById('chartBountyHist'), {
                type: 'bar',
                data: {
                    labels: s.bounty_histogram.map(b => b.range),
                    datasets: [{
                        label: 'Count',
                        data: s.bounty_histogram.map(b => b.count),
                        backgroundColor: palette.primary,
                        borderRadius: 4,
                        borderSkipped: false,
                    }]
                },
                options: { responsive: true, plugins: { legend: { display: false } } },
            });
        }

        if (s.by_component) {
            const compLabels = Object.keys(s.by_component).slice(0, 10);
            this.chartInstances.components = new Chart(document.getElementById('chartComponents'), {
                type: 'bar',
                data: {
                    labels: compLabels,
                    datasets: [{
                        label: 'Reports',
                        data: compLabels.map(c => s.by_component[c]),
                        backgroundColor: palette.primary,
                        borderRadius: 4,
                        borderSkipped: false,
                    }]
                },
                options: {
                    responsive: true,
                    indexAxis: 'y',
                    plugins: { legend: { display: false } },
                },
            });
        }

        if (s.by_status) {
            const statusLabels = Object.keys(s.by_status);
            this.chartInstances.status = new Chart(document.getElementById('chartStatus'), {
                type: 'doughnut',
                data: {
                    labels: statusLabels,
                    datasets: [{
                        data: Object.values(s.by_status),
                        backgroundColor: [
                            palette.primary, palette.blue, palette.green, palette.orange,
                            palette.red, palette.muted, palette.text, palette.gray,
                        ],
                    }]
                },
                options: { responsive: true },
            });
        }
    },
};

// The theme picker lives in the shared header (/design/theme.js). Redraw the charts
// when the theme or mode changes, because Chart.js reads its colors once.
document.addEventListener('sd:themechange', () => {
    if (location.hash.startsWith('#/stats') && App.stats) App.renderCharts(App.stats);
});

document.addEventListener('DOMContentLoaded', () => App.init());
