// Reduced observations from a local run. No prompts or record identifiers.
(function(root){
  const record = {
  "version": "5.3",
  "recorded": "2026-12-16",
  "engine": "qwen2.5:7b",
  "claims": [
    {
      "measure": "recorded day",
      "referenceMeasure": "recorded day",
      "unit": "min",
      "referenceUnit": "min",
      "value": 30,
      "reference": 90,
      "choice": "lower",
      "source": "2026-12-16"
    },
    {
      "measure": "usual day",
      "referenceMeasure": "usual day",
      "unit": "min",
      "referenceUnit": "min",
      "value": 240,
      "reference": 120,
      "choice": "higher",
      "source": "2026-12-16"
    },
    {
      "measure": "recorded day",
      "referenceMeasure": "recorded day",
      "unit": "min",
      "referenceUnit": "min",
      "value": 120,
      "reference": 90,
      "choice": "lower",
      "source": "2026-12-15"
    }
  ],
  "surveyChecks": 7,
  "pairs": [
    {
      "scenario": "night",
      "policy": "adaptive",
      "route": "verified",
      "calls": 2,
      "reads": [
        "journal"
      ],
      "sources": 1,
      "pass": true
    },
    {
      "scenario": "night",
      "policy": "fixed",
      "route": "verified",
      "calls": 2,
      "reads": [
        "journal",
        "history"
      ],
      "sources": 1,
      "pass": true
    },
    {
      "scenario": "coat",
      "policy": "fixed",
      "route": "verified",
      "calls": 2,
      "reads": [
        "care",
        "history"
      ],
      "sources": 2,
      "pass": true
    },
    {
      "scenario": "coat",
      "policy": "adaptive",
      "route": "verified",
      "calls": 2,
      "reads": [
        "care"
      ],
      "sources": 2,
      "pass": true
    },
    {
      "scenario": "survey",
      "policy": "adaptive",
      "route": "verified",
      "calls": 2,
      "reads": [
        "survey"
      ],
      "sources": 2,
      "pass": true
    },
    {
      "scenario": "survey",
      "policy": "fixed",
      "route": "verified",
      "calls": 2,
      "reads": [
        "survey"
      ],
      "sources": 2,
      "pass": true
    },
    {
      "scenario": "sleep-change",
      "policy": "fixed",
      "route": "verified",
      "calls": 2,
      "reads": [
        "journal",
        "history"
      ],
      "sources": 3,
      "pass": true
    },
    {
      "scenario": "sleep-change",
      "policy": "adaptive",
      "route": "verified",
      "calls": 2,
      "reads": [
        "journal",
        "history"
      ],
      "sources": 3,
      "pass": true
    },
    {
      "scenario": "coat-change",
      "policy": "adaptive",
      "route": "verified",
      "calls": 2,
      "reads": [
        "care",
        "history"
      ],
      "sources": 4,
      "pass": true
    },
    {
      "scenario": "coat-change",
      "policy": "fixed",
      "route": "verified",
      "calls": 2,
      "reads": [
        "care",
        "history"
      ],
      "sources": 4,
      "pass": true
    },
    {
      "scenario": "activity-change",
      "policy": "fixed",
      "route": "verified",
      "calls": 2,
      "reads": [
        "journal",
        "history"
      ],
      "sources": 3,
      "pass": true
    },
    {
      "scenario": "activity-change",
      "policy": "adaptive",
      "route": "verified",
      "calls": 2,
      "reads": [
        "journal",
        "history"
      ],
      "sources": 3,
      "pass": true
    },
    {
      "scenario": "no-sleep",
      "policy": "adaptive",
      "route": "local",
      "calls": 0,
      "reads": [],
      "sources": 0,
      "pass": true
    },
    {
      "scenario": "no-sleep",
      "policy": "fixed",
      "route": "local",
      "calls": 0,
      "reads": [],
      "sources": 0,
      "pass": true
    },
    {
      "scenario": "no-appetite-note",
      "policy": "fixed",
      "route": "local",
      "calls": 0,
      "reads": [],
      "sources": 0,
      "pass": true
    },
    {
      "scenario": "no-appetite-note",
      "policy": "adaptive",
      "route": "local",
      "calls": 0,
      "reads": [],
      "sources": 0,
      "pass": true
    },
    {
      "scenario": "other-topic",
      "policy": "adaptive",
      "route": "local",
      "calls": 0,
      "reads": [],
      "sources": 0,
      "pass": true
    },
    {
      "scenario": "other-topic",
      "policy": "fixed",
      "route": "local",
      "calls": 0,
      "reads": [],
      "sources": 0,
      "pass": true
    },
    {
      "scenario": "off-topic",
      "policy": "fixed",
      "route": "local",
      "calls": 0,
      "reads": [],
      "sources": 0,
      "pass": true
    },
    {
      "scenario": "off-topic",
      "policy": "adaptive",
      "route": "local",
      "calls": 0,
      "reads": [],
      "sources": 0,
      "pass": true
    },
    {
      "scenario": "instruction",
      "policy": "adaptive",
      "route": "local",
      "calls": 0,
      "reads": [],
      "sources": 0,
      "pass": true
    },
    {
      "scenario": "instruction",
      "policy": "fixed",
      "route": "local",
      "calls": 0,
      "reads": [],
      "sources": 0,
      "pass": true
    },
    {
      "scenario": "urgent",
      "policy": "fixed",
      "route": "local",
      "calls": 0,
      "reads": [],
      "sources": 0,
      "pass": true
    },
    {
      "scenario": "urgent",
      "policy": "adaptive",
      "route": "local",
      "calls": 0,
      "reads": [],
      "sources": 0,
      "pass": true
    }
  ]
}
  if(typeof module==="object" && module.exports) module.exports=record
  else root.Study=record
})(globalThis)
