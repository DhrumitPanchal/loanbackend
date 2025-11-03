class CrudRepository {
  constructor(model) {
    this.model = model;
  }

  async create(data) {
    try {
      // console.log("coupon data", data);
      const result = await this.model.create(data);
      return result;
    } catch (error) {
      throw error;
    }
  }

  async destroy(id) {
    try {
      const result = await this.model.findByIdAndDelete(id);
      return result;
    } catch (error) {
      throw error;
    }
  }

  async get(id, populateFields) {
    try {
      // Check if the ID is valid
      let query = this.model.findById(id);
      // console.log("query", query);
      // console.log("populateFields", populateFields);

      if (populateFields) {
        query = query.populate(populateFields);
      }
      if (populateFields && populateFields.length > 0) {
        populateFields.forEach((field) => {
          query = query.populate(field);
        });
      }

      const result = await query.exec();
      // console.log("result", result);
      return result;
    } catch (error) {
      console.log("Error in get method:", error?.message);
      throw error;
    }
  }

  async getAll(
    filterCon = {},
    sortCon = {},
    pageNum,
    limitNum,
    populateFields = []
  ) {
    let query = this.model
      .find(filterCon)
      .sort(sortCon)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum);

    // Only populate "actionRecords" if it exists in the schema
    if (this.model.schema.path("actionRecords")) {
      query = query.populate("actionRecords");
    }

    // If populateFields array is provided, apply each populate field to the query
    if (populateFields && populateFields.length > 0) {
      populateFields.forEach((field) => {
        let pathName = null;
        if (typeof field === "string") {
          pathName = field.split(".")[0];
        } else if (field && field.path) {
          pathName = String(field.path).split(".")[0];
        }
        if (!pathName || this.model.schema.path(pathName)) {
          query = query.populate(field);
        }
      });
    }
    try {
      const result = await query;
      // Get the total count of documents matching the filter
      const totalDocuments = await this.model.countDocuments(filterCon);

      return {
        result,
        currentPage: pageNum,
        totalPages: Math.ceil(totalDocuments / limitNum),
        totalDocuments,
      };
    } catch (error) {
      console.log("error is ----> ", error);
      throw error.message;
    }
  }

  /**
   * Special listing for isPaymentReleased flag.
   * This method fetches a (large) result-set, filters deals where either
   * - deal.isPaymentReleased === true OR
   * - there exists an actionRecord of type 'deal_dispatch' whose timestamp is
   *   more than termsAndConditions.dispatchDays after the deal creation
   * Then applies pagination and returns the same response shape as getAll.
   */
  async getAllWithPaymentReleasedFilter(
    filterCon = {},
    sortCon = {},
    pageNum = 1,
    limitNum = 10,
    populateFields = [],
    fetchLimit = 1000000
  ) {
    // remove any direct isPaymentReleased constraint from the base filter
    const baseFilter = { ...filterCon };
    if (Object.prototype.hasOwnProperty.call(baseFilter, "isPaymentReleased")) {
      delete baseFilter.isPaymentReleased;
    }

    // Build query (no skip/limit here because we need full set to filter)
    let query = this.model.find(baseFilter).sort(sortCon).limit(fetchLimit);

    if (this.model.schema.path("actionRecords")) {
      query = query.populate("actionRecords");
    }

    if (populateFields && populateFields.length > 0) {
      populateFields.forEach((field) => {
        let pathName = null;
        if (typeof field === "string") {
          pathName = field.split(".")[0];
        } else if (field && field.path) {
          pathName = String(field.path).split(".")[0];
        }
        if (!pathName || this.model.schema.path(pathName)) {
          query = query.populate(field);
        }
      });
    }

    try {
      const allDeals = await query;
      const MS_PER_DAY = 24 * 60 * 60 * 1000;

      const filteredDeals = allDeals.filter((deal) => {
        try {
          if (!deal) return false;
          if (deal.isPaymentReleased) return true;

          // Include if payment already released
          if (deal.isPaymentReleased) return true;

          // Use paymentReleaseDays primarily; fall back to dispatchDays for older data
          const paymentReleaseDays =
            deal &&
            deal.termsAndConditions &&
            (deal.termsAndConditions.paymentReleaseDays ??
              deal.termsAndConditions.dispatchDays)
              ? Number(
                  deal.termsAndConditions.paymentReleaseDays ??
                    deal.termsAndConditions.dispatchDays
                )
              : 0;

          if (!paymentReleaseDays || paymentReleaseDays <= 0) return false;

          const actionRecords = deal.actionRecords || [];
          const dispatchAction = actionRecords.find(
            (ar) => ar && String(ar.actionType) === "deal_dispatch"
          );

          if (!dispatchAction) return false;

          const actionTime =
            dispatchAction.timestamp || dispatchAction.createdAt;
          if (!actionTime) return false;

          // Compare against current time: if dispatch happened more than
          // paymentReleaseDays ago, include the deal
          const now = new Date();
          const diff = now - new Date(actionTime);
          return diff > paymentReleaseDays * MS_PER_DAY;
        } catch (err) {
          return false;
        }
      });

      // Apply pagination
      let paginatedResult = filteredDeals;
      let totalDocuments = filteredDeals.length;
      let totalPages = 1;

      if (limitNum > 0) {
        totalPages = Math.ceil(totalDocuments / limitNum) || 0;
        const start = (pageNum - 1) * limitNum;
        paginatedResult = filteredDeals.slice(start, start + limitNum);
      }

      return {
        result: paginatedResult,
        currentPage: pageNum,
        totalPages,
        totalDocuments,
      };
    } catch (error) {
      console.log("error in getAllWithPaymentReleasedFilter --->", error);
      throw error;
    }
  }

  async update(id, data, populateFields = []) {
    try {
      const query = this.model.findByIdAndUpdate(id, data, { new: true });

      if (populateFields && populateFields.length > 0) {
        populateFields.forEach((field) => {
          query.populate(field);
        });
      }

      const result = await query;
      return result;
    } catch (error) {
      throw error;
    }
  }
}

export default CrudRepository;
