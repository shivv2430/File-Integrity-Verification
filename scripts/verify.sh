#!/bin/bash

cd "$(dirname "$0")/.." || exit 1

case "$1" in

  baseline)
    shasum -a 256 files/* > hashes/original_hashes.txt
    echo "Baseline saved successfully!"
    ;;

  verify)
    if [ ! -f hashes/original_hashes.txt ]; then
      echo "Baseline not found!"
      exit 1
    fi

    echo "===== FILE INTEGRITY REPORT ====="

    while read -r expected file; do
      if [ ! -f "$file" ]; then
        echo "MISSING: $file"
      else
        actual=$(shasum -a 256 "$file" | awk '{print $1}')

        if [ "$expected" = "$actual" ]; then
          echo "UNCHANGED: $file"
        else
          echo "MODIFIED: $file"
        fi
      fi
    done < hashes/original_hashes.txt

    echo "===== VERIFICATION COMPLETE ====="
    ;;

  *)
    echo "Usage: ./scripts/verify.sh baseline|verify"
    ;;

esac
