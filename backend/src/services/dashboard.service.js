import { ROLES } from "../constants/roles.js";

const dashboardData = {
  [ROLES.ADMIN]: {
    headline: "School command center",
    subheadline:
      "Monitor academics, finance, and user access from one operational view.",
    quickStats: [
      {
        title: "Active students",
        value: "1,248",
        context: "Enrollment synced across sections",
      },
      {
        title: "Staff members",
        value: "88",
        context: "Teaching and non-teaching staff",
      },
      {
        title: "Fee collection rate",
        value: "92%",
        context: "Current billing cycle reconciliation",
      },
    ],
    workQueue: [
      "Review pending staff onboarding requests",
      "Validate fee structure changes for the upcoming term",
      "Publish academic calendar revisions",
    ],
    spotlight: [
      "Attendance trend improved by 4.8% this week",
      "Transport billing export is ready for review",
      "Three parent communication campaigns are scheduled",
    ],
  },
  [ROLES.STAFF]: {
    headline: "Teaching operations desk",
    subheadline:
      "Track assigned classes, complete attendance, and keep assessments on schedule.",
    quickStats: [
      {
        title: "Assigned classes",
        value: "6",
        context: "Across primary and middle school",
      },
      {
        title: "Pending attendance",
        value: "2",
        context: "Needs submission before noon",
      },
      {
        title: "Marks to publish",
        value: "14",
        context: "Assessment entries awaiting final review",
      },
    ],
    workQueue: [
      "Submit attendance for Class 8A",
      "Complete science assessment uploads",
      "Review counseling note requests",
    ],
    spotlight: [
      "Parent-teacher meeting requests updated this morning",
      "Two timetable substitutions were assigned",
      "New circular available for staff acknowledgement",
    ],
  },
  [ROLES.STUDENT]: {
    headline: "Student self-service hub",
    subheadline:
      "Stay on top of attendance, fees, announcements, and academic progress.",
    quickStats: [
      {
        title: "Attendance",
        value: "96.2%",
        context: "Current term consolidated view",
      },
      {
        title: "Upcoming classes",
        value: "4",
        context: "Remaining classes for today",
      },
      {
        title: "Outstanding fees",
        value: "INR 6,500",
        context: "Due before April 15",
      },
    ],
    workQueue: [
      "Review the updated timetable for next week",
      "Download the latest unit test result sheet",
      "Acknowledge the sports day circular",
    ],
    spotlight: [
      "Library return reminder is due tomorrow",
      "Exam hall ticket publishing window opens soon",
      "One new message from the class teacher",
    ],
  },
};

export const getDashboardOverview = (user) => {
  const roleDashboard = dashboardData[user.role] ?? dashboardData[ROLES.STUDENT];

  return {
    schoolName: "Vidhyadhristi School Network",
    headline: roleDashboard.headline,
    subheadline: roleDashboard.subheadline,
    quickStats: roleDashboard.quickStats,
    workQueue: roleDashboard.workQueue,
    spotlight: roleDashboard.spotlight,
    viewer: {
      name: `${user.profile.firstName} ${user.profile.lastName}`.trim(),
      email: user.email,
      role: user.role,
    },
  };
};

