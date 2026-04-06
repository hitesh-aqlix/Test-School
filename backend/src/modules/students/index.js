import authenticate from "../../middlewares/authenticate.js";
import studentRoutes from "../../routes/v1/student.routes.js";

const studentsModule = {
  key: "students",
  name: "Students",
  basePath: "/students",
  router: studentRoutes,
  middlewares: [authenticate],
};

export default studentsModule;

