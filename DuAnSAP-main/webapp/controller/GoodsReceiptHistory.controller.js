sap.ui.define([
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "../model/formatter",
    "./BaseController",
    "sap/ui/core/Fragment"
], function (Filter, FilterOperator, formatter, BaseController, Fragment) {
    "use strict";

    return BaseController.extend("com.sap341.smartwarehouse.controller.GoodsReceiptHistory", {
        formatter: formatter,

        onInit: function () {
            // Khởi tạo model lưu data cho chi tiết History
            this.getView().setModel(new sap.ui.model.json.JSONModel(), "historyDetailModel");
        },

        onSearch: function () {
            var sMatId = this.byId("filterMaterial").getValue();
            var sPlant = this.byId("filterPlant").getSelectedKey();
            var sSLoc = this.byId("filterStorageLocation").getSelectedKey();
            var aFilters = [];

            if (sMatId) {
                sMatId = sMatId.toUpperCase();
                // BE HistorySet chỉ implement filter theo MaterialId/Plant/StorageLocation
                aFilters.push(new Filter("MaterialId", FilterOperator.Contains, sMatId));
            }
            if (sPlant) {
                aFilters.push(new Filter("Plant", FilterOperator.EQ, sPlant));
            }
            if (sSLoc) {
                aFilters.push(new Filter("StorageLocation", FilterOperator.EQ, sSLoc));
            }

            var oBinding = this.byId("historyTable").getBinding("items");
            if (oBinding) {
                oBinding.filter(aFilters);
            }
        },

        onPlantChange: function (oEvent) {
            var sPlant = oEvent.getSource().getSelectedKey();
            var oSlocComboBox = this.byId("filterStorageLocation");
            
            // Xóa Sloc đã chọn cũ
            oSlocComboBox.setSelectedKey("");
            
            // Lọc danh sách Sloc theo Plant
            if (oSlocComboBox) {
                var oBinding = oSlocComboBox.getBinding("items");
                if (oBinding) {
                    oBinding.filter(sPlant ? [new Filter("PlantId", FilterOperator.EQ, sPlant)] : []);
                }
            }
            this.onSearch();
        },

        onReset: function () {
            this.byId("filterMaterial").setValue("");
            this.byId("filterPlant").setSelectedKey("");
            this.byId("filterStorageLocation").setSelectedKey("");
            var oBinding = this.byId("filterStorageLocation").getBinding("items");
            if (oBinding) {
                oBinding.filter([]);
            }
            this.onSearch();
        },

        onRefresh: function () {
            this.getView().byId("historyTable").getBinding("items").refresh();
        },

        // Mở popup xem toàn bộ 12 fields của chứng từ
        onOpenHistoryDetail: function (oEvent) {
            var oCtx = oEvent.getSource().getBindingContext();
            var oData = oCtx.getObject();

            // Normalize một số field name để popup luôn có đủ dữ liệu (phòng trường hợp property khác casing)
            var oDetail = Object.assign({}, oData);
            if (!oDetail.Year && oDetail.PostingYear) { oDetail.Year = oDetail.PostingYear; }
            if (!oDetail.Year && oDetail.posting_year) { oDetail.Year = oDetail.posting_year; }

            this.getView().getModel("historyDetailModel").setData(oDetail);

            if (!this._oHistoryDetailDialog) {
                Fragment.load({
                    id: this.getView().getId(),
                    name: "com.sap341.smartwarehouse.fragment.HistoryDetailDialog",
                    controller: this
                }).then(function (oDialog) {
                    this._oHistoryDetailDialog = oDialog;
                    this.getView().addDependent(this._oHistoryDetailDialog);
                    this._oHistoryDetailDialog.open();
                }.bind(this));
            } else {
                this._oHistoryDetailDialog.open();
            }
        },

        onCloseHistoryDetail: function () {
            if (this._oHistoryDetailDialog) {
                this._oHistoryDetailDialog.close();
            }
        },

        onNavBack: function () {
            var oHistory = sap.ui.core.routing.History.getInstance();
            var sPreviousHash = oHistory.getPreviousHash();
            if (sPreviousHash !== undefined) {
                window.history.go(-1);
            } else {
                this.getRouter().navTo("Dashboard", {}, true);
            }
        }
    });
});