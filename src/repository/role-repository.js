import Role from "../models/Role.js";
import CrudRepository from "./crud-repository.js";

class RoleRepository extends CrudRepository {
  constructor() {
    super(Role);
  }

  async findByName(name, limit = 10) {
    try {
      const roles = await Role.find({
        name: { $regex: new RegExp(name, "i") },
      })
        .limit(limit)
        .exec();
      return roles;
    } catch (error) {
      throw error;
    }
  }
}

export { RoleRepository };
