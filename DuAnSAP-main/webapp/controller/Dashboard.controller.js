sap.ui.define([
	"com/sap341/smartwarehouse/controller/BaseController",
	"com/sap341/smartwarehouse/model/formatter"
], function (BaseController, formatter) {
	"use strict";

	return BaseController.extend("com.sap341.smartwarehouse.controller.Dashboard", {
		formatter: formatter,
		onInit: function () {
			this.getRouter().getRoute("Dashboard").attachPatternMatched(this._onRouteMatched, this);
		},

		_onRouteMatched: function () {
			var oView = this.getView();
			oView.bindElement("/DashboardKPISet('1')");
			oView.getModel().refresh();
		},

		onNavToMaterialList: function () {
			this.getRouter().navTo("MaterialList");
		},

		onNavToStockList: function () {
			this.getRouter().navTo("StockList");
		},

		onNavToHistory: function () {
			this.getRouter().navTo("History");
		}
	});
});
