sap.ui.define([
    "com/sap341/smartwarehouse/controller/BaseController",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "../model/formatter"
], function (BaseController, Filter, FilterOperator, formatter) {
    "use strict";

    return BaseController.extend("com.sap341.smartwarehouse.controller.MaterialDetail", {
        formatter: formatter,

        onInit: function () {
            this.getRouter().getRoute("MaterialDetail").attachPatternMatched(this._onObjectMatched, this);
        },

        _onObjectMatched: function (oEvent) {
            var sMaterialId = oEvent.getParameter("arguments").MaterialId;
            var oModel = this.getOwnerComponent().getModel();

            // TẠO KEY CHUẨN
            var sPath = oModel.createKey("/MaterialSet", {
                MaterialId: sMaterialId
            });

            this.getView().bindElement({
                path: sPath,
                events: {
                    dataRequested: function () { this.getView().setBusy(true); }.bind(this),
                    dataReceived: function () { this.getView().setBusy(false); }.bind(this)
                }
            });

            // Lọc 2 bảng con bên trong Detail
            this._applySubTableFilters(sMaterialId);
        },

        _applySubTableFilters: function (sMaterialId) {
            var aFilters = [new Filter("MaterialId", FilterOperator.EQ, sMaterialId)];

            var oStockTable = this.byId("stockTableDetail");
            if (oStockTable) {
                var oStockBinding = oStockTable.getBinding("items");
                if (oStockBinding) {
                    oStockBinding.filter(aFilters);
                } else {
                    oStockTable.attachEventOnce("updateFinished", function () {
                        var oB = oStockTable.getBinding("items");
                        if (oB) { oB.filter(aFilters); }
                    });
                }
            }

            var oHistoryTable = this.byId("historyTableDetail");
            if (oHistoryTable) {
                var oHistBinding = oHistoryTable.getBinding("items");
                if (oHistBinding) {
                    oHistBinding.filter(aFilters);
                } else {
                    oHistoryTable.attachEventOnce("updateFinished", function () {
                        var oB = oHistoryTable.getBinding("items");
                        if (oB) { oB.filter(aFilters); }
                    });
                }
            }
        },

        onNavToStockDetail: function (oEvent) {
            var oCtx = oEvent.getSource().getBindingContext();
            this.getRouter().navTo("StockDetail", {
                MaterialId: oCtx.getProperty("MaterialId"),
                Plant: oCtx.getProperty("Plant"),
                StorageLocation: oCtx.getProperty("StorageLocation")
            });
        },

        onRefresh: function () {
            this.getView().getElementBinding().refresh();
        },

        onNavBack: function () {
            this.getRouter().navTo("MaterialList", {}, true);
        }
    });
});