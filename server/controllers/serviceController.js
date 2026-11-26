import Visitor from "../models/Visitor.js";
import User from "../models/User.js";

const validStatuses = [
    "pending",
    "approved",
    "rejected",
    "checked_in",
    "checked_out",
    "cancelled"
];

// Common function
const fetchVisitors = async (req, res, baseFilter = {}) => {
    try {
        const {
            visitorName,
            employeeName,
            employee,
            receptionist,
            status,
            visitDate,
            from,
            to,
            page = 1,
            limit = 10,
            sort = "latest"
        } = req.query;

        // 1. Status validation
        if (status && !validStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid status"
            });
        }

        // 2. Pagination validation
        const pageNumber = Number(page);
        const limitNumber = Number(limit);

        if (
            !Number.isInteger(pageNumber) ||
            pageNumber < 1 ||
            !Number.isInteger(limitNumber) ||
            limitNumber < 1 ||
            limitNumber > 100
        ) {
            return res.status(400).json({
                message: "Invalid page or limit"
            });
        }

        // 3. Sort validation
        if (sort !== "latest" && sort !== "oldest") {
            return res.status(400).json({
                message: "Invalid sort value"
            });
        }

        // 4. Date filter validation
        if (visitDate && (from || to)) {
            return res.status(400).json({
                message: "Use visitDate or from/to"
            });
        }

        if ((from && !to) || (!from && to)) {
            return res.status(400).json({
                message: "Both from and to dates are required"
            });
        }

        // 5. Create filter
        const filter = { ...baseFilter };

        // 6. Employee ID filter
        if (employee && req.user.role !== "employee") {
            const employeeUser = await User.findById(employee);

            if (!employeeUser) {
                return res.status(404).json({
                    message: "Employee not found"
                });
            }

            if (employeeUser.role !== "employee") {
                return res.status(400).json({
                    message: "Given user is not an employee"
                });
            }

            filter.employee = employeeUser._id;
        }

        // 7. Receptionist ID filter
        if (receptionist) {
            const receptionistUser = await User.findById(receptionist);

            if (!receptionistUser) {
                return res.status(404).json({
                    message: "Receptionist not found"
                });
            }

            if (receptionistUser.role !== "receptionist") {
                return res.status(400).json({
                    message: "Given user is not a receptionist"
                });
            }

            filter.receptionist = receptionistUser._id;
        }

        // 8. Visitor name search
        if (visitorName?.trim()) {
            filter.visitorName = {
                $regex: visitorName.trim(),
                $options: "i"
            };
        }

        // 9. Status filter
        if (status) {
            filter.status = status;
        }

        // 10. Employee name search
        if (employeeName?.trim()) {
            const employees = await User.find({
                name: {
                    $regex: employeeName.trim(),
                    $options: "i"
                },
                role: "employee"
            }).select("_id");

            let employeeIds = employees.map(user => user._id);

            // If employee ID filter is already present,
            // combine it with employee name search
            if (filter.employee) {
                employeeIds = employeeIds.filter(
                    id => id.toString() === filter.employee.toString()
                );
            }

            filter.employee = {
                $in: employeeIds
            };
        }

        // 11. Single date filter
        if (visitDate) {
            const start = new Date(`${visitDate}T00:00:00`);
            const end = new Date(start);
            end.setDate(end.getDate() + 1);

            if (
                isNaN(start.getTime()) ||
                !/^\d{4}-\d{2}-\d{2}$/.test(visitDate)
            ) {
                return res.status(400).json({
                    message: "Invalid visitDate"
                });
            }

            filter.visitDate = {
                $gte: start,
                $lt: end
            };
        }

        // 12. Date range filter
        if (from && to) {
            const start = new Date(`${from}T00:00:00`);
            const end = new Date(`${to}T00:00:00`);

            if (
                isNaN(start.getTime()) ||
                isNaN(end.getTime()) ||
                !/^\d{4}-\d{2}-\d{2}$/.test(from) ||
                !/^\d{4}-\d{2}-\d{2}$/.test(to)
            ) {
                return res.status(400).json({
                    message: "Invalid date range"
                });
            }

            if (start > end) {
                return res.status(400).json({
                    message: "From date cannot be after to date"
                });
            }

            end.setDate(end.getDate() + 1);

            filter.visitDate = {
                $gte: start,
                $lt: end
            };
        }

        // 13. Pagination
        const skip = (pageNumber - 1) * limitNumber;

        const sortOrder = sort === "latest" ? -1 : 1;

        // 14. Total count
        const totalVisitors = await Visitor.countDocuments(filter);

        // 15. Fetch visitors
        const visitors = await Visitor.find(filter)
            .populate("employee", "name email")
            .populate("receptionist", "name email")
            .sort({ createdAt: sortOrder })
            .skip(skip)
            .limit(limitNumber);

        // 16. Response
        return res.status(200).json({
            message: "Visitors fetched successfully",
            totalVisitors,
            currentPage: pageNumber,
            totalPages: Math.ceil(totalVisitors / limitNumber),
            limit: limitNumber,
            visitors
        });

    } catch (error) {
        return res.status(500).json({
            message: "Failed to fetch visitors",
            error: error.message
        });
    }
};


// Admin
export const getAllVisitors = (req, res) => {
    return fetchVisitors(req, res);
};


// Receptionist
export const getReceptionistVisitors = (req, res) => {
    return fetchVisitors(req, res);
};


// Employee
export const getEmployeeVisitors = (req, res) => {
    return fetchVisitors(req, res, {
        employee: req.user.id
    });
};