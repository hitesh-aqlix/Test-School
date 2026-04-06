import authenticate from "../../middlewares/authenticate.js";
import expensesRoutes from "../../routes/v1/expenses.routes.js";

const expensesModule = {
  key: "expenses",
  name: "Expenses",
  basePath: "/expenses",
  router: expensesRoutes,
  middlewares: [authenticate],
};

export default expensesModule;
