import { useState, useEffect } from "react";
import { useCallStore } from "@/store/useCallStore";
import type { Call } from "@/types";

// Mock call data matching the calls table IDs
const mockCalls: Record<string, Call> = {
  "01234": {
    id: "01234",
    transactionId: "txn-01234",
    callId: "01234",
    companyId: 1,
    projectId: 1,
    agentName: "David Kim",
    audio: null,
    audioName: "call-01234.mp3",
    audioSize: 5242880,
    fileExtension: "mp3",
    processState: "done",
    processDate: "2025-09-12T10:34:00Z",
    baseCallDetails: [
      { name: "Company", value: "Acme Corp" },
      { name: "Project", value: "Retention Q3" },
      { name: "Duration", value: "05:12" },
    ],
    transcription: {
      transcriptionText: "Full conversation transcript...",
      diarization: [
        {
          turnIndex: 0,
          speaker: "Customer",
          text: "Hi, I'm having trouble with my internet connection. It keeps dropping out and it's driving me crazy.",
          sentiment: "Negative",
        },
        {
          turnIndex: 1,
          speaker: "Agent",
          text: "I'm so sorry to hear that. Let's see if we can troubleshoot the issue. First, can you tell me what kind of modem or router you have?",
          sentiment: "Neutral",
        },
        {
          turnIndex: 2,
          speaker: "Customer",
          text: "It's a NetEnforcer. Hold on, let me check the number. It's TD2800.",
          sentiment: "Neutral",
        },
        {
          turnIndex: 3,
          speaker: "Agent",
          text: "Okay, model TD2800. Let's start by resetting the modem. Can you unplug it from the power source and wait for 30 seconds, then plug it back in and turn it on?",
          sentiment: "Neutral",
        },
        {
          turnIndex: 4,
          speaker: "Customer",
          text: "Yes, I've already done that several times, and it hasn't helped.",
          sentiment: "Negative",
        },
        {
          turnIndex: 5,
          speaker: "Agent",
          text: "I understand how frustrating this can be. Let's try something else. Can you try connecting your computer directly to the modem with an Ethernet cable and see if you're able to get a stable internet connection that way?",
          sentiment: "Neutral",
        },
        {
          turnIndex: 6,
          speaker: "Customer",
          text: "Okay, I'll try that. But it was plugged in before.",
          sentiment: "Neutral",
        },
        {
          turnIndex: 7,
          speaker: "Agent",
          text: "Oh, I see. Well, let's give it a try and see what happens.",
          sentiment: "Neutral",
        },
        {
          turnIndex: 8,
          speaker: "Customer",
          text: "It's actually working now. I can't believe it.",
          sentiment: "Positive",
        },
        {
          turnIndex: 9,
          speaker: "Agent",
          text: "I'm glad to hear that. Do you want to try to access a website just to make sure?",
          sentiment: "Neutral",
        },
        {
          turnIndex: 10,
          speaker: "Customer",
          text: "Yeah, that's a good idea. Hold on. Looking good, yup, it works fine.",
          sentiment: "Positive",
        },
        {
          turnIndex: 11,
          speaker: "Agent",
          text: "Great. Is there anything else I can assist you with?",
          sentiment: "Positive",
        },
        {
          turnIndex: 12,
          speaker: "Customer",
          text: "No, that's all. I'm so glad we got that resolved. Thanks for your help.",
          sentiment: "Positive",
        },
        {
          turnIndex: 13,
          speaker: "Agent",
          text: "My pleasure. Thank you for calling Single Step Digital. Goodbye.",
          sentiment: "Positive",
        },
      ],
    },
    scoreCard: {
      groups: [
        {
          groupId: 1,
          groupName: "Opening",
          questions: [
            {
              id: 1,
              text: "Did the agent greet the customer professionally?",
              score: 8,
              maxPoint: 10,
              evidences: [
                {
                  speaker: "Agent",
                  turnIndex: 0,
                  quote:
                    "Hello, thank you for calling. How can I assist you today?",
                },
              ],
              justification:
                "Professional greeting with clear offer of assistance",
              tag: "greeting",
              result: "Pass",
            },
          ],
        },
        {
          groupId: 2,
          groupName: "Resolution",
          questions: [
            {
              id: 2,
              text: "Was the customer issue resolved?",
              score: 7,
              maxPoint: 10,
              evidences: [
                {
                  speaker: "Agent",
                  turnIndex: 6,
                  quote: "Let me see what I can do to help retain you",
                },
              ],
              justification: "Agent attempted to resolve but outcome unclear",
              tag: "resolution",
              result: "Pass",
            },
          ],
        },
        {
          groupId: 3,
          groupName: "Closing",
          questions: [
            {
              id: 3,
              text: "Did the agent close the call appropriately?",
              score: 8,
              maxPoint: 10,
              evidences: [],
              justification: "Appropriate closing",
              tag: "closing",
              result: "Pass",
            },
          ],
        },
      ],
    },
    sentimentAnalisys: {
      summary:
        "The customer started with a neutral tone but became slightly negative when requesting cancellation. The agent maintained a positive and professional tone throughout, attempting to retain the customer.",
      sentiment: [
        {
          speaker: "Customer",
          averageScore: 6.5,
          trend: "declining",
          evidences: [
            {
              turnIndex: 5,
              quote: "I want to cancel my subscription.",
              score: 4,
              justification: "Negative sentiment expressed",
            },
          ],
        },
        {
          speaker: "Agent",
          averageScore: 8.5,
          trend: "stable",
          evidences: [
            {
              turnIndex: 0,
              quote: "Hello, thank you for calling",
              score: 9,
              justification: "Positive professional tone",
            },
          ],
        },
      ],
    },
    anomaly: {
      flag: "Green",
      justification: [],
    },
  },
  "01235": {
    id: "01235",
    transactionId: "txn-01235",
    callId: "01235",
    companyId: 2,
    projectId: 2,
    agentName: "Aisha Mohamed",
    audio: null,
    audioName: "call-01235.mp3",
    audioSize: 3145728,
    fileExtension: "mp3",
    processState: "processing",
    processDate: "2025-09-12T11:05:00Z",
    baseCallDetails: [
      { name: "Company", value: "Softline Solutions" },
      { name: "Project", value: "Sales Outreach" },
      { name: "Duration", value: "03:45" },
    ],
    transcription: {
      transcriptionText: "Processing...",
      diarization: [],
    },
    scoreCard: {
      groups: [],
    },
    sentimentAnalisys: {
      summary: "Processing...",
      sentiment: [],
    },
    anomaly: {
      flag: "Green",
      justification: [],
    },
  },
  "01236": {
    id: "01236",
    transactionId: "txn-01236",
    callId: "01236",
    companyId: 3,
    projectId: 3,
    agentName: "Priya Sharma",
    audio: null,
    audioName: "call-01236.mp3",
    audioSize: 6291456,
    fileExtension: "mp3",
    processState: "done",
    processDate: "2025-09-11T16:47:00Z",
    baseCallDetails: [
      { name: "Company", value: "Fintek Global" },
      { name: "Project", value: "Support Desk" },
      { name: "Duration", value: "06:28" },
    ],
    transcription: {
      transcriptionText: "Full conversation transcript...",
      diarization: [
        {
          turnIndex: 0,
          speaker: "Agent",
          text: "Good afternoon, Fintek Global support. How can I help?",
          sentiment: "Positive",
        },
        {
          turnIndex: 1,
          speaker: "Customer",
          text: "I'm having trouble accessing my account.",
          sentiment: "Negative",
        },
        {
          turnIndex: 2,
          speaker: "Agent",
          text: "I'm sorry to hear that. Let me help you troubleshoot.",
          sentiment: "Positive",
        },
        {
          turnIndex: 3,
          speaker: "Customer",
          text: "I've been trying for hours.",
          sentiment: "Negative",
        },
        {
          turnIndex: 4,
          speaker: "Agent",
          text: "I understand your frustration. Can you verify your identity first?",
          sentiment: "Positive",
        },
        {
          turnIndex: 5,
          speaker: "Customer",
          text: "Why do I need to do that again?",
          sentiment: "Negative",
        },
      ],
    },
    scoreCard: {
      groups: [
        {
          groupId: 1,
          groupName: "Opening",
          questions: [
            {
              id: 1,
              text: "Did the agent greet the customer professionally?",
              score: 9,
              maxPoint: 10,
              evidences: [
                {
                  speaker: "Agent",
                  turnIndex: 0,
                  quote: "Good afternoon, Fintek Global support",
                },
              ],
              justification: "Professional greeting",
              tag: "greeting",
              result: "Pass",
            },
          ],
        },
        {
          groupId: 2,
          groupName: "ID Verification",
          questions: [
            {
              id: 2,
              text: "Was proper ID verification performed?",
              score: 0,
              maxPoint: 10,
              evidences: [],
              justification: "ID verification was missed",
              tag: "verification",
              result: "Fail",
            },
          ],
        },
      ],
    },
    sentimentAnalisys: {
      summary:
        "Customer expressed frustration throughout the call. Agent maintained professionalism but missed critical ID verification step.",
      sentiment: [
        {
          speaker: "Customer",
          averageScore: 3.5,
          trend: "declining",
          evidences: [
            {
              turnIndex: 1,
              quote: "I'm having trouble",
              score: 4,
              justification: "Negative sentiment",
            },
            {
              turnIndex: 3,
              quote: "I've been trying for hours",
              score: 2,
              justification: "High frustration",
            },
          ],
        },
        {
          speaker: "Agent",
          averageScore: 7.5,
          trend: "stable",
          evidences: [
            {
              turnIndex: 2,
              quote: "I'm sorry to hear that",
              score: 8,
              justification: "Empathetic response",
            },
          ],
        },
      ],
    },
    anomaly: {
      flag: "Red",
      justification: [
        "Missing ID verification",
        "Customer frustration not properly addressed",
      ],
    },
  },
  "01237": {
    id: "01237",
    transactionId: "txn-01237",
    callId: "01237",
    companyId: 4,
    projectId: 4,
    agentName: "Michael Johnson",
    audio: null,
    audioName: "call-01237.mp3",
    audioSize: 4194304,
    fileExtension: "mp3",
    processState: "done",
    processDate: "2025-09-11T09:22:00Z",
    baseCallDetails: [
      { name: "Company", value: "HealthPlus Care" },
      { name: "Project", value: "Claims Follow-up" },
      { name: "Duration", value: "04:18" },
    ],
    transcription: {
      transcriptionText: "Full conversation transcript...",
      diarization: [
        {
          turnIndex: 0,
          speaker: "Agent",
          text: "Hello, HealthPlus Care. This is Michael.",
          sentiment: "Positive",
        },
        {
          turnIndex: 1,
          speaker: "Customer",
          text: "Hi, I'm calling about my claim.",
          sentiment: "Neutral",
        },
        {
          turnIndex: 2,
          speaker: "Agent",
          text: "I can help with that. What's your claim number?",
          sentiment: "Positive",
        },
      ],
    },
    scoreCard: {
      groups: [
        {
          groupId: 1,
          groupName: "Opening",
          questions: [
            {
              id: 1,
              text: "Did the agent greet the customer professionally?",
              score: 7,
              maxPoint: 10,
              evidences: [],
              justification: "Basic greeting",
              tag: "greeting",
              result: "Pass",
            },
          ],
        },
      ],
    },
    sentimentAnalisys: {
      summary: "Neutral conversation with standard interaction.",
      sentiment: [
        {
          speaker: "Customer",
          averageScore: 6.0,
          trend: "stable",
          evidences: [],
        },
        {
          speaker: "Agent",
          averageScore: 7.0,
          trend: "stable",
          evidences: [],
        },
      ],
    },
    anomaly: {
      flag: "Green",
      justification: [],
    },
  },
  "01238": {
    id: "01238",
    transactionId: "txn-01238",
    callId: "01238",
    companyId: 5,
    projectId: 5,
    agentName: "Emma Schneider",
    audio: null,
    audioName: "call-01238.mp3",
    audioSize: 4718592,
    fileExtension: "mp3",
    processState: "done",
    processDate: "2025-09-10T14:15:00Z",
    baseCallDetails: [
      { name: "Company", value: "BrightCom Retail" },
      { name: "Project", value: "Holiday Campaign" },
      { name: "Duration", value: "04:45" },
    ],
    transcription: {
      transcriptionText: "Full conversation transcript...",
      diarization: [
        {
          turnIndex: 0,
          speaker: "Agent",
          text: "Thank you for calling BrightCom. How may I assist?",
          sentiment: "Positive",
        },
        {
          turnIndex: 1,
          speaker: "Customer",
          text: "I'm interested in your holiday special.",
          sentiment: "Positive",
        },
      ],
    },
    scoreCard: {
      groups: [
        {
          groupId: 1,
          groupName: "Opening",
          questions: [
            {
              id: 1,
              text: "Did the agent greet the customer professionally?",
              score: 8,
              maxPoint: 10,
              evidences: [],
              justification: "Professional greeting",
              tag: "greeting",
              result: "Pass",
            },
          ],
        },
      ],
    },
    sentimentAnalisys: {
      summary: "Positive interaction with customer showing interest.",
      sentiment: [
        {
          speaker: "Customer",
          averageScore: 8.5,
          trend: "improving",
          evidences: [],
        },
      ],
    },
    anomaly: {
      flag: "Yellow",
      justification: ["Minor issue detected"],
    },
  },
  "01239": {
    id: "01239",
    transactionId: "txn-01239",
    callId: "01239",
    companyId: 6,
    projectId: 6,
    agentName: "Oleksandr Shevchenko",
    audio: null,
    audioName: "call-01239.mp3",
    audioSize: 3670016,
    fileExtension: "mp3",
    processState: "done",
    processDate: "2025-09-10T08:40:00Z",
    baseCallDetails: [
      { name: "Company", value: "OrbitTel" },
      { name: "Project", value: "Customer Retention" },
      { name: "Duration", value: "03:40" },
    ],
    transcription: {
      transcriptionText: "Full conversation transcript...",
      diarization: [
        {
          turnIndex: 0,
          speaker: "Agent",
          text: "OrbitTel customer service.",
          sentiment: "Neutral",
        },
        {
          turnIndex: 1,
          speaker: "Customer",
          text: "I want to cancel my service immediately!",
          sentiment: "Negative",
        },
        {
          turnIndex: 2,
          speaker: "Agent",
          text: "I understand. Can you tell me why?",
          sentiment: "Neutral",
        },
      ],
    },
    scoreCard: {
      groups: [
        {
          groupId: 1,
          groupName: "Opening",
          questions: [
            {
              id: 1,
              text: "Did the agent greet the customer professionally?",
              score: 5,
              maxPoint: 10,
              evidences: [],
              justification: "Minimal greeting",
              tag: "greeting",
              result: "Fail",
            },
          ],
        },
      ],
    },
    sentimentAnalisys: {
      summary:
        "Customer is very upset and wants to cancel. Agent response was minimal.",
      sentiment: [
        {
          speaker: "Customer",
          averageScore: 2.0,
          trend: "declining",
          evidences: [
            {
              turnIndex: 1,
              quote: "I want to cancel my service immediately!",
              score: 1,
              justification: "Very negative",
            },
          ],
        },
      ],
    },
    anomaly: {
      flag: "Red",
      justification: ["Customer extremely upset", "Agent response inadequate"],
    },
  },
};

export function useCallDetail(id: string) {
  const { setSelectedCall } = useCallStore();
  const [call, setCall] = useState<Call | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Simulate API call delay
    const fetchCall = () => {
      setLoading(true);
      setError(null);

      // Simulate network delay
      setTimeout(() => {
        const mockCall = mockCalls[id];
        if (mockCall) {
          setCall(mockCall);
          setSelectedCall(mockCall);
        } else {
          setError("Call not found");
        }
        setLoading(false);
      }, 300);
    };

    if (id) {
      fetchCall();
    } else {
      setLoading(false);
      setError("No call ID provided");
    }
  }, [id, setSelectedCall]);

  return { call, loading, error };
}
