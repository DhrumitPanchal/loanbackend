import Enquiry from "../models/Enquiry.js";
import CrudRepository from "./crud-repository.js";

class EnquiryRepository extends CrudRepository {
  constructor() {
    super(Enquiry);
  }

  async findByPan(panNo, limit = 10) {
    try {
      const enquiries = await Enquiry.find({
        panNo: { $regex: new RegExp(panNo, "i") },
      })
        .limit(limit)
        .exec();
      return enquiries;
    } catch (error) {
      throw error;
    }
  }
}

export { EnquiryRepository };
