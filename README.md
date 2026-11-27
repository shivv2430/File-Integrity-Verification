# File Integrity Verification (SHA-256)

A beginner-friendly cybersecurity project built with **Node.js**, **Express**, **HTML**, **CSS**, and **SHA-256** cryptographic hashing to detect unauthorized file modifications automatically.

**Live Deployment:** https://verify-khaki-seven.vercel.app/

## Features

- **Generate SHA-256 Hash**: Calculate and inspect the SHA-256 digest, file name, and size of any uploaded file.
- **Save as Original**: Register a file's original SHA-256 hash securely on the server (`hashes/registered_hashes.json`).
- **Automatic File Verification**: Re-upload a file and click **Verify File** to automatically compute its new SHA-256 hash, compare it with the stored original hash, and display:
  - **File Unchanged** (hashes match)
  - **File Modified** (hashes differ)
  - **Original file not registered** (no baseline hash saved yet)
- **Side-by-Side Hash Comparison**: Displays both the stored original hash and the newly calculated hash for clear demonstration.
- **CLI Verification Script**: Includes `scripts/verify.sh` for command-line baseline creation and verification.

## Project Structure

```text
File-Integrity-Verification/
├── files/                    # Sample files for testing
├── hashes/
│   ├── original_hashes.txt   # Baseline hashes for scripts/verify.sh
│   └── registered_hashes.json# Server-stored original hashes (created on save)
├── public/
│   └── index.html            # Web UI (HTML, CSS, Web Crypto SHA-256)
├── reports/                  # Integrity check reports
├── scripts/
│   └── verify.sh             # Bash baseline & verify script
├── package.json
└── server.js                 # Express server & verification API
```

## Run Locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the server:
   ```bash
   node server.js
   ```
3. Open `http://127.0.0.1:3000` in your browser.
