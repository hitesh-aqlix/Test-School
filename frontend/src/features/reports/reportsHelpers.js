export const defaultStudentReportFilters = {
  class: "",
  section: "",
  page: 1,
  limit: 50,
};

export const defaultStaffReportFilters = {
  department: "",
  page: 1,
  limit: 50,
};

export const defaultAttendanceReportFilters = {
  startDate: "",
  endDate: "",
  class: "",
  attendanceType: "student",
  page: 1,
  limit: 50,
};

export const defaultFeeReportFilters = {
  startDate: "",
  endDate: "",
  class: "",
  paymentStatus: "",
  page: 1,
  limit: 50,
};

export const defaultExamReportFilters = {
  examId: "",
  class: "",
  page: 1,
  limit: 50,
};

export const defaultTransportReportFilters = {
  route: "",
  class: "",
  page: 1,
  limit: 50,
};

// Export-ready structure converters
export const convertToCSV = (data, headers) => {
  if (!data || data.length === 0) return "";

  const csvHeaders = headers.join(",");
  const csvRows = data
    .map((row) =>
      headers
        .map((header) => {
          const value = row[header];
          if (value === null || value === undefined) return "";
          if (typeof value === "string" && value.includes(",")) {
            return `"${value}"`;
          }
          return value;
        })
        .join(","),
    )
    .join("\n");

  return `${csvHeaders}\n${csvRows}`;
};

export const downloadCSV = (csvContent, filename) => {
  const element = document.createElement("a");
  element.setAttribute(
    "href",
    `data:text/csv;charset=utf-8,${encodeURIComponent(csvContent)}`,
  );
  element.setAttribute("download", filename);
  element.style.display = "none";
  document.body.appendChild(element);
  element.click();
  document.body.removeChild(element);
};
