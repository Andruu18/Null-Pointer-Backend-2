import { Invitation, INVITATION_STATUS, InvitationModel } from "../Models/Invitation.Model";

const invitationServices = {
  create: async (invitation: Invitation) => {
    return await InvitationModel.create(invitation);
  },
  findByCode: async (code: string) => {
    return await InvitationModel.findOne({ code });
  },
  findByCodeDetailed: async (code: string) => {
    return await InvitationModel.findOne({ code })
      .populate("group", "name")
      .populate("createdBy", "name lastname");
  },
  listByGroup: async (group: string) => {
    return await InvitationModel.find({ group }).sort({ createdAt: -1 }).limit(50);
  },

    claim: async (code: string, userId: string) => {
    return await InvitationModel.findOneAndUpdate(
      { code, status: INVITATION_STATUS.PENDING, expiresAt: { $gt: new Date() } },
      { status: INVITATION_STATUS.ACCEPTED, usedBy: userId, usedAt: new Date() },
      { returnDocument: "after" },
    );
  },
  reject: async (code: string, userId: string) => {
    return await InvitationModel.findOneAndUpdate(
      { code, status: INVITATION_STATUS.PENDING, expiresAt: { $gt: new Date() } },
      { status: INVITATION_STATUS.REJECTED, usedBy: userId, usedAt: new Date() },
      { returnDocument: "after" },
    );
  },

  release: async (code: string) => {
    await InvitationModel.updateOne(
      { code },
      {
        $set: { status: INVITATION_STATUS.PENDING },
        $unset: { usedBy: "", usedAt: "" },
      },
    );
  },
  deleteByGroup: async (group: string) => {
    await InvitationModel.deleteMany({ group });
  },
};

export { invitationServices };