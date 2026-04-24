# Complaint Analyzer API Contract

This frontend can call an external complaint analysis service through `VITE_COMPLAINT_ANALYZER_URL`.

## Endpoint

`POST /api/complaint-analysis`

## Request Body

```json
{
  "title": "Defective iPhone received after online order",
  "description": "I ordered an iPhone from an e-commerce site, but the delivered phone overheats, restarts automatically, and the seller refused replacement.",
  "category": "Product",
  "priority": "Medium",
  "costRange": "₹50,000 - ₹75,000",
  "attachments": [
    {
      "id": "invoice-1",
      "name": "invoice.pdf",
      "sizeLabel": "1.2 MB",
      "type": "PDF"
    }
  ]
}
```

## Response Body

```json
{
  "summary": "This complaint appears most related to defective or unsafe product.",
  "confidenceLabel": "High confidence match",
  "detectedCategory": "Product",
  "severityScore": 88,
  "severityLabel": "Critical",
  "suggestedPriority": "High",
  "recommendedForum": "Immediate escalation to grievance officer and consumer commission preparation",
  "issues": [
    "Defective or unsafe product"
  ],
  "rights": [
    "Right to be protected against hazardous goods and deficient products.",
    "Right to seek repair, replacement, refund, or compensation for loss caused by a defective product."
  ],
  "laws": [
    "Consumer Protection Act, 2019: product liability and unfair trade practices may be triggered if a defective item was sold.",
    "Sale terms, warranty promises, or return policy representations can support the complaint when the delivered item is not fit for normal use."
  ],
  "immediateActions": [
    "Stop using the product if it appears unsafe or causes overheating, sparks, leakage, or data loss.",
    "Ask the seller in writing for a replacement, repair, or full refund within a defined timeline.",
    "Request a written inspection report if the seller claims there is no defect."
  ],
  "evidence": [
    "Invoice, order confirmation, and delivery date.",
    "Photos or video showing the defect during normal use.",
    "Warranty card, return policy screenshot, and all chats or emails with the seller."
  ],
  "escalationSteps": [
    "First raise the issue with the seller, service provider, or marketplace and ask for a written response.",
    "If there is no resolution, escalate to the business grievance officer or nodal support channel.",
    "If the issue remains unresolved, prepare a consumer commission complaint with the documents listed above."
  ],
  "disclaimer": "This is guidance for complaint triage, not a final legal determination. The exact law violations depend on the full facts and documents."
}
```

## Required Response Fields

The frontend works best when the API returns these fields:

- `summary`
- `confidenceLabel`
- `detectedCategory`
- `severityScore`
- `severityLabel`
- `suggestedPriority`
- `recommendedForum`
- `issues`
- `rights`
- `laws`
- `immediateActions`
- `evidence`
- `escalationSteps`
- `disclaimer`

If some fields are missing, the frontend falls back to local defaults where possible.

## Status Codes

- `200 OK`: successful analysis
- `400 Bad Request`: invalid or incomplete input
- `500 Internal Server Error`: analyzer failed

## Frontend Integration

Set the environment variable in `.env`:

```env
VITE_COMPLAINT_ANALYZER_URL=http://localhost:8000/api/complaint-analysis
```

The frontend sends a JSON `POST` request and expects a JSON response.
