/*
 * Test unitaire du changement de statut d'une commande par l'admin, sans base de données.
 */
import {beforeEach, describe, expect, jest, test} from "@jest/globals";

const mockFind = jest.fn();
const mockUpdate = jest.fn();
const none = jest.fn();
jest.unstable_mockModule("../../../models/orderModel.js", () => ({
    findOrderByIdForAdmin: mockFind, updateOrderStatus: mockUpdate,
    saveOrder: none, saveOrderItem: none, setOrderSession: none, markOrderPaid: none, lockPendingOrderBySession: none,
    findOrderItems: none, findOrdersByUser: none, findOrderByIdForUser: none, findAllOrders: none,
}));
jest.unstable_mockModule("../../../models/productModel.js", () => ({lockProduct: none, decreaseStock: none, increaseStock: none}));
jest.unstable_mockModule("../../../helper/transaction.js", () => ({withTransactional: none}));
jest.unstable_mockModule("../../../services/paymentService.js", () => ({createCheckoutSession: none}));

const {changeOrderStatus} = await import("../../../services/orderService.js");

describe("orderService.changeOrderStatus", () => {
    beforeEach(() => jest.clearAllMocks());

    test.each([["PAID", "SHIPPED"], ["SHIPPED", "DELIVERED"]])("%s → %s : accepté", async (before, after) => {
        mockFind.mockResolvedValue({order_id: 3, status: before});
        await changeOrderStatus(3, after);
        expect(mockUpdate).toHaveBeenCalledWith(3, after);
    });

    test.each([["PENDING_PAYMENT", "SHIPPED"], ["CANCELLED", "SHIPPED"], ["PAID", "DELIVERED"]])("%s → %s : refusé, 409", async (before, after) => {
        mockFind.mockResolvedValue({order_id: 3, status: before});
        await expect(changeOrderStatus(3, after)).rejects.toMatchObject({statusCode: 409});
        expect(mockUpdate).not.toHaveBeenCalled();
    });

    test("commande inconnue → 404", async () => {
        mockFind.mockResolvedValue(undefined);
        await expect(changeOrderStatus(99, "SHIPPED")).rejects.toMatchObject({statusCode: 404});
    });
});
