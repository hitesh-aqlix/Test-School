# Reports Module - Integration & Usage Guide

## 🚀 Quick Start

### 1. Backend is Ready
The reports module is **automatically active** once you:
- Run the development server: `npm run dev`
- Or start the backend: `npm run start`

All 6 report endpoints are available at:
- `http://localhost:PORT/reports/students`
- `http://localhost:PORT/reports/staff`
- `http://localhost:PORT/reports/attendance`
- `http://localhost:PORT/reports/fees`
- `http://localhost:PORT/reports/exams`
- `http://localhost:PORT/reports/transport`

### 2. Frontend is Ready
Navigate to the reports dashboard:
- **Admin Access**: `/admin/reports` (dashboard landing)
- **Report URLs**:
  - `/admin/reports/students`
  - `/admin/reports/staff`
  - `/admin/reports/attendance`
  - `/admin/reports/fees`
  - `/admin/reports/exams`
  - `/admin/reports/transport`

---

## 📋 API Usage Examples

### Get Student Report
```bash
curl -X GET "http://localhost:3000/reports/students?class=10-A&section=A&page=1&limit=50" \
  -H "Authorization: Bearer <your_jwt_token>" \
  -H "Cookie: refreshToken=<refresh_token>"
```

**Query Parameters**:
- `class` (optional): Filter by class (e.g., "10-A")
- `section` (optional): Filter by section (e.g., "A")
- `page` (optional): Page number (default: 1)
- `limit` (optional): Records per page (default: 50, max: 100)

### Get Attendance Report with Date Range
```bash
curl -X GET "http://localhost:3000/reports/attendance?startDate=2024-01-01&endDate=2024-01-31&attendanceType=student&class=10-A" \
  -H "Authorization: Bearer <your_jwt_token>"
```

**Query Parameters for Attendance**:
- `startDate` (optional): ISO8601 format (YYYY-MM-DD)
- `endDate` (optional): ISO8601 format
- `attendanceType` (optional): "student" or "staff" (default: "student")
- `class` (optional): Filter by class

### Get Fee Report with Payment Status
```bash
curl -X GET "http://localhost:3000/reports/fees?startDate=2024-01-01&paymentStatus=pending&class=10-A" \
  -H "Authorization: Bearer <your_jwt_token>"
```

**Query Parameters for Fees**:
- `startDate`, `endDate` (optional)
- `paymentStatus` (optional): "pending", "partial", or "paid"
- `class` (optional): Filter by class

---

## 🔌 Frontend Integration Examples

### Using Redux to Fetch Reports
```jsx
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchStudentReport,
  setStudentReportFilters,
} from '../features/reports/reportsSlice';

function MyComponent() {
  const dispatch = useDispatch();
  const { studentReport } = useSelector(state => state.reports);
  const { data, status, error } = studentReport;

  useEffect(() => {
    dispatch(fetchStudentReport({
      class: '10-A',
      section: 'A',
      page: 1,
      limit: 50
    }));
  }, []);

  if (status === 'loading') return <CircularProgress />;
  if (error) return <Alert severity="error">{error}</Alert>;

  return <ReportTable rows={data?.report} />;
}
```

### Using Report Components
```jsx
import {
  ReportFilters,
  ReportTable,
  ReportExportButton,
} from '../components/reports';

const filterConfig = [
  {
    name: 'class',
    label: 'Class',
    type: 'text',
    placeholder: 'e.g., 10-A',
  },
  {
    name: 'startDate',
    label: 'Start Date',
    type: 'date',
  },
];

function CustomReport() {
  const [filters, setFilters] = useState({});

  return (
    <>
      <ReportFilters
        filters={filters}
        onFilterChange={setFilters}
        onApplyFilters={() => console.log(filters)}
        filterConfig={filterConfig}
      />
      <ReportExportButton data={reportData} columns={columns} />
      <ReportTable rows={reportData} columns={columns} />
    </>
  );
}
```

---

## 📊 Report Response Format

All reports return the same structured format:

```javascript
{
  success: true,
  message: "Report fetched successfully.",
  data: {
    report: [
      {
        // Individual record fields based on report type
        enrollmentNumber: "ENR001",
        name: "John Doe",
        // ... other fields
      }
    ],
    summary: {
      // Aggregated statistics specific to report
      totalRecords: 150,
      totalAmount: 50000,
      presentCount: 145,
      // ... other stats
    },
    metadata: {
      page: 1,
      limit: 50,
      total: 150,
      totalPages: 3,
      generatedAt: "2024-04-06T10:30:00Z"
    }
  }
}
```

---

## 🎯 Adding New Reports

To add a new report type (e.g., Grades Report):

### 1. Backend Service
```javascript
// backend/src/services/reports.service.js
export const getGradesSummaryReport = async ({
  query: { class: classFilter = "", page = 1, limit = 50 } = {},
  user,
}) => {
  // Your service logic
  return {
    report: [],
    summary: { /* stats */ },
    metadata: { /* pagination */ }
  };
};
```

### 2. Backend Controller
```javascript
// backend/src/controllers/reports.controller.js
export const getGradesReport = asyncHandler(async (req, res) => {
  const report = await getGradesSummaryReport({
    query: req.query,
    user: req.user,
  });
  sendSuccess(res, {
    message: "Grades report fetched successfully.",
    data: report,
  });
});
```

### 3. Backend Routes
```javascript
// backend/src/routes/v1/reports.routes.js
router.get(
  "/grades",
  reportAccess,
  gradesReportQueryValidation,
  validateRequest,
  getGradesReport,
);
```

### 4. Frontend Service
```javascript
// frontend/src/services/reports/reportsService.js
getGradesReport: async (filters = {}) => {
  const response = await apiClient.get("/reports/grades", {
    params: filters,
  });
  return response.data.data;
},
```

### 5. Frontend Redux
```javascript
// frontend/src/features/reports/reportsSlice.js
export const fetchGradesReport = createAsyncThunk(
  "reports/fetchGradesReport",
  async (filters, { rejectWithValue }) => {
    try {
      return await reportsService.getGradesReport(filters);
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error));
    }
  },
);

// Add to initialState and reducers
```

### 6. Frontend Page
```javascript
// frontend/src/pages/reports/GradesSummaryPage.jsx
export const GradesSummaryPage = () => {
  // Similar to other summary pages
};
```

---

## 🔍 Debugging Tips

### Check if Module is Active
```javascript
// In browser console, you can test the API
fetch('/reports/students', {
  headers: {
    'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
  }
})
.then(r => r.json())
.then(console.log)
```

### Redux DevTools
Install Redux DevTools browser extension to:
- See state changes
- Time-travel debug
- Monitor action dispatch

### Network Tab
Check browser DevTools Network tab:
- Verify request headers include auth token
- Check response status (200 = success, 403 = auth error, 400 = validation error)
- Review response payload

---

## ⚙️ Configuration

### Pagination Limits
Change in `backend/src/services/reports.service.js`:
```javascript
const MAX_PAGE_SIZE = 100; // Current limit
```

### Filter Defaults
Update in `frontend/src/features/reports/reportsHelpers.js`:
```javascript
export const defaultStudentReportFilters = {
  class: "",
  section: "",
  page: 1,
  limit: 50, // Change default here
};
```

### API Timeout
Check in `frontend/src/api/apiClient.js` for request timeout settings.

---

## 📱 Mobile Responsiveness

- **ReportFilters**: Auto grid layout adapts to screen size
- **ReportTable**: Responsive with horizontal scroll on small screens
- **ReportExportButton**: Always visible in action bar
- **Summary Cards**: Grid responsive (1 col mobile, 2 tablets, 4 desktop)

---

## 🔐 Permission Levels

Currently, all reports require:
- **Admin** role (full access)
- **Staff** role (full access)
- **Student** role (NOT allowed - blocked by middleware)

To allow students to see their own reports:
1. Add role check in service
2. Filter results to user's own data
3. Update authorize middleware

---

## 📈 Performance Considerations

- **Large Datasets**: Pagination is enforced (max 100 per page)
- **Date Ranges**: Narrow ranges improve query speed
- **Indexes**: Ensure DB has indexes on: date, class, status fields
- **Caching**: Consider Redis for frequently accessed reports

---

## 🐛 Common Issues

### "Unauthorized to access reports"
_ Verify user role is admin or staff
- Check JWT token is valid
- Confirm auth middleware is activated

### "No data available"
- Check if filters are too restrictive
- Verify data exists in database
- Try clearing filters and page 1

### CSV Export Not Working
- Ensure data is not empty
- Check browser console for errors
- Verify columns array matches data keys

### Loading Never Completes
- Check network tab for failed requests
- Verify API endpoint is accessible
- Check backend logs for errors

---

## 📚 Related Documentation

- [CODEBASE_INDEX.md](CODEBASE_INDEX.md) - Full project structure
- [REPORTS_IMPLEMENTATION.md](REPORTS_IMPLEMENTATION.md) - Detailed implementation
- Backend: [backend/src/README.md](backend/src/README.md) (if exists)
- Frontend: [frontend/README.md](frontend/README.md) (if exists)

---

## ✅ Next Steps

1. **Test Reports**
   - Navigate to `/admin/reports`
   - Apply filters
   - Export to CSV
   - Verify pagination

2. **Connect to Navigation**
   - Add "Reports" menu item to sidebar (if not auto-added)
   - Update navigation config if needed

3. **Customize**
   - Add your school logo to report headers
   - Customize summary stat cards
   - Adjust column widths/order

4. **Data Population**
   - Seed test data for reports
   - Verify all model relationships work
   - Test edge cases

5. **Monitor**
   - Watch API response times
   - Monitor database query performance
   - Collect user feedback

---

## 🆘 Support

If you encounter issues:

1. Check error messages in browser console
2. Review backend logs
3. Verify database connectivity
4. Check Redux state in DevTools
5. Review this guide and implementation docs

---

*Last Updated: April 6, 2026*  
*Reports Module v1.0 - Production Ready*
