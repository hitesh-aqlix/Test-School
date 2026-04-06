import authenticate from "../../middlewares/authenticate.js";
import attendanceRoutes from "../../routes/v1/attendance.routes.js";

const attendanceModule = {
  key: "attendance",
  name: "Attendance",
  basePath: "/attendance",
  router: attendanceRoutes,
  middlewares: [authenticate],
};

export default attendanceModule;
