import Module from "../models/Module.js";
import CrudRepository from "./crud-repository.js";

class ModuleRepository extends CrudRepository {
  constructor() {
    super(Module);
  }

  async findByName(name, limit = 10) {
    try {
      const modules = await Module.find({
        name: { $regex: new RegExp(name, "i") },
      })
        .limit(limit)
        .exec();
      return modules;
    } catch (error) {
      throw error;
    }
  }
}

export { ModuleRepository };
