#!/usr/bin/env bash
# Assembles the static dist/ directory for Cloudflare Pages deployment.
# Output: ~22.5MB (ui assets + index/stats + per-issue report.json/report.md only)
# Excludes: attachments, raw JSON, discovery queue files.
set -euo pipefail

DIST=dist
DATA=data

echo "Building ${DIST}/..."
rm -rf "${DIST}"
mkdir -p "${DIST}"

# Copy UI assets
cp -r ui/* "${DIST}/"

# Copy Cloudflare _headers file (root-level config)
cp _headers "${DIST}/"

# Inject deploy-mode meta tag into index.html (after <meta charset=...>)
sed -i.bak 's|<meta charset="UTF-8">|<meta charset="UTF-8">\n    <meta name="vrp-deploy-mode" content="static">|' "${DIST}/index.html"
rm -f "${DIST}/index.html.bak"

# Fingerprint the mutable app assets so Cloudflare cannot serve stale UI logic
# from the custom-domain cache after a deployment.
fingerprint() {
    local rel="$1"
    local src="${DIST}/${rel}"
    local hash
    if command -v sha256sum >/dev/null 2>&1; then
        hash=$(sha256sum "${src}" | awk '{print substr($1, 1, 12)}')
    else
        hash=$(shasum -a 256 "${src}" | awk '{print substr($1, 1, 12)}')
    fi
    local hashed="${rel%.*}.${hash}.${rel##*.}"
    cp "${src}" "${DIST}/${hashed}"
    sed -i.bak "s|\"${rel}\"|\"${hashed}\"|" "${DIST}/index.html"
    rm -f "${DIST}/index.html.bak"
}
fingerprint "js/app.js"
fingerprint "js/components.js"
fingerprint "css/app.css"
# The shared design files change with every design update, so they get a fingerprint too.
fingerprint_abs() {
    local rel="$1"
    local src="${DIST}/${rel}"
    local hash
    if command -v sha256sum >/dev/null 2>&1; then
        hash=$(sha256sum "${src}" | awk '{print substr($1, 1, 12)}')
    else
        hash=$(shasum -a 256 "${src}" | awk '{print substr($1, 1, 12)}')
    fi
    local hashed="${rel%.*}.${hash}.${rel##*.}"
    cp "${src}" "${DIST}/${hashed}"
    sed -i.bak "s|\"/${rel}\"|\"/${hashed}\"|" "${DIST}/index.html"
    rm -f "${DIST}/index.html.bak"
}
fingerprint_abs "design/tokens.css"
fingerprint_abs "design/components.css"
fingerprint_abs "design/theme.js"

# Copy top-level data files
if [ ! -f "${DATA}/index.json" ] || [ ! -f "${DATA}/stats.json" ]; then
    echo "ERROR: ${DATA}/index.json or ${DATA}/stats.json missing. Run 'vrp update' first." >&2
    exit 1
fi
mkdir -p "${DIST}/data/issues"
cp "${DATA}/index.json" "${DIST}/data/"
cp "${DATA}/stats.json" "${DIST}/data/"

# Stamp the page with a version of the data. The app adds it to every data request,
# so a browser never reuses data it stored from an older deploy.
if command -v sha256sum >/dev/null 2>&1; then
    DATA_VERSION=$(cat "${DATA}/index.json" "${DATA}/stats.json" | sha256sum | awk '{print substr($1, 1, 12)}')
else
    DATA_VERSION=$(cat "${DATA}/index.json" "${DATA}/stats.json" | shasum -a 256 | awk '{print substr($1, 1, 12)}')
fi
sed -i.bak "s|<meta charset=\"UTF-8\">|<meta charset=\"UTF-8\">\n    <meta name=\"vrp-data-version\" content=\"${DATA_VERSION}\">|" "${DIST}/index.html"
rm -f "${DIST}/index.html.bak"

# Copy per-issue report.json + report.md only (no attachments, no raw JSON)
for issue_dir in "${DATA}/issues"/*/; do
    id=$(basename "${issue_dir}")
    dest="${DIST}/data/issues/${id}"
    mkdir -p "${dest}"
    [ -f "${issue_dir}/report.json" ] && cp "${issue_dir}/report.json" "${dest}/"
    [ -f "${issue_dir}/report.md"   ] && cp "${issue_dir}/report.md"   "${dest}/"
done

SIZE=$(du -sh "${DIST}" | cut -f1)
COUNT=$(find "${DIST}/data/issues" -name "report.json" | wc -l | tr -d ' ')
echo "Done: ${DIST}/ is ${SIZE}, ${COUNT} reports deployed."
