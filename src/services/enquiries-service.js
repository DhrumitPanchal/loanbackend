import { EnquiryRepository } from "../repository/enquiry-repository.js";
import { StatusCodes } from "http-status-codes";
import AppError from "../utils/errors/app-error.js";

class EnquiriesService {
  constructor() {
    this.enquiryRepository = new EnquiryRepository();
  }

  async create(data) {
    try {
      const enquiry = await this.enquiryRepository.create(data);
      return enquiry;
    } catch (error) {
      throw new AppError(
        "Cannot create enquiry",
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  async getAll(query) {
    try {
      const {
        page = 1,
        limit = 10,
        filters = "{}",
        search = "",
        searchFields = "{}",
        sort = "{}",
      } = query;
      const pageNum = parseInt(page);
      const limitNum = parseInt(limit);

      const parsedFilters = JSON.parse(filters);
      const parsedSort = JSON.parse(sort);
      const parsedSearchFields = JSON.parse(searchFields);

      const filterConditions = { ...parsedFilters };

      const searchConditions = [];
      if (parsedSearchFields && Object.keys(parsedSearchFields).length > 0) {
        for (const [field, term] of Object.entries(parsedSearchFields)) {
          if (
            term !== undefined &&
            term !== null &&
            String(term).trim() !== ""
          ) {
            searchConditions.push({
              [field]: { $regex: String(term), $options: "i" },
            });
          }
        }
      }

      if (search && String(search).trim().length > 0) {
        // try searching on name and panNo and mobile
        searchConditions.push({ firstName: { $regex: search, $options: "i" } });
        searchConditions.push({ lastName: { $regex: search, $options: "i" } });
        searchConditions.push({ panNo: { $regex: search, $options: "i" } });
        searchConditions.push({ mobile: { $regex: search, $options: "i" } });
      }

      if (searchConditions.length > 0) {
        if (filterConditions.$or && Array.isArray(filterConditions.$or)) {
          filterConditions.$or = filterConditions.$or.concat(searchConditions);
        } else {
          filterConditions.$or = searchConditions;
        }
      }

      const sortConditions = {};
      for (const [field, direction] of Object.entries(parsedSort)) {
        sortConditions[field] = direction === "asc" ? 1 : -1;
      }

      const enquiries = await this.enquiryRepository.getAll(
        filterConditions,
        sortConditions,
        pageNum,
        limitNum
      );

      return enquiries;
    } catch (error) {
      throw new AppError(
        "Cannot fetch enquiries",
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  async get(id) {
    try {
      const enquiry = await this.enquiryRepository.get(id);
      return enquiry;
    } catch (error) {
      throw new AppError(
        "Cannot fetch enquiry",
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  async update(id, data) {
    try {
      const enquiry = await this.enquiryRepository.update(id, data);
      return enquiry;
    } catch (error) {
      throw new AppError(
        "Cannot update enquiry",
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  async delete(id) {
    try {
      const result = await this.enquiryRepository.destroy(id);
      return result;
    } catch (error) {
      throw new AppError(
        "Cannot delete enquiry",
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }
}

export default EnquiriesService;
