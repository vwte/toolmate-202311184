#!/bin/sh
# Creates the severity, priority, status, type and feature labels with the GitHub CLI.
# Usage (from the repository folder, after "gh auth login"):  sh scripts/create-labels.sh
set -e
label() { gh label create "$1" --color "$2" --description "$3" --force; }

label "severity:S1-critical" B60205 "Security leak, double booking, data loss - respond within 24 h"
label "severity:S2-major"    D93F0B "A feature rule fails - respond within 48 h"
label "severity:S3-minor"    FBCA04 "Workaround exists - fix within the iteration"
label "severity:S4-trivial"  C2E0C6 "Cosmetic or code smell - fix before release"
label "priority:P1"          5319E7 "Fix now, blocks release"
label "priority:P2"          8F6BE8 "Fix this iteration"
label "priority:P3"          D4C5F9 "Next iteration / backlog"
label "type:defect"          D73A4A "Defect report"
label "type:change-request"  0075CA "Change request"
label "status:new"           EDEDED "Not triaged yet"
label "sonarqube"            4E9BCD "Raised from a SonarQube issue"
label "ai-assisted"          F9D0C4 "Contains AI-assisted code or configuration"
label "dependencies"         0366D6 "Dependency update"
for f in "F1 Verification" "F2 Listing" "F3 Search" "F4 Booking" "F5 Handover" "F6 Return"; do
  id=$(echo "$f" | cut -d' ' -f1 | tr 'A-Z' 'a-z')
  label "feature:$id" BFD4F2 "$f"
done
echo "Labels created."
