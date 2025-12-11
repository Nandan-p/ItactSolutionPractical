// Please see documentation at https://learn.microsoft.com/aspnet/core/client-side/bundling-and-minification
// for details on configuring this project to bundle and minify static web assets.

// Write your JavaScript code.
//referance - https://www.c-sharpcorner.com/article/pagination-in-mvc-with-jquery-datatable/
var i = 1;
function AddRows() {
    var data = "<tr><td><span>" + i + ".</span></td><td><select id='ddlCatagory_" + i + "' name='catagory' class='form-select form-select-sm' data-row-id=" + i + " onchange='handleCategoryddlChange(this)'><option value='0' selected>Select Catagory</option></select></td><td><select id='ddlItem_" + i + "' name='item' class='form-select form-select-sm' data-row-id=" + i + " onchange='handleItemddlChange(this)'><option value='0' selected>Select Item</option></select></td><td><input type='number' id='Rate_" + i + "' class='form-control form-control-sm' name='rate' disabled='disabled' /></td><td><input type='number' id='Quantity_" + i + "' class='form-control form-control-sm' name='quantity' data-row-id=" + i + " onkeyup='CalculateTotal(this)' /> </td><td><input type='number' id='ItemTotal_" + i + "' class='form-control form-control-sm' name='itemTotal' disabled='disabled' /></td></tr>";
    $('#tbl_body').append(data);
    BindCategory(i);
    i++;

};

// Add Data Function
function Add() {
    var res = notvalidate();
    if (res) {
        $('#error').show();
        $('#error').html(res);
        return;
    }
    else {
        $('#error').hide();
    }
    var orderDetails = getAllValues()
    var orderDetail = {
        id: parseInt($('#OrderId').val()) || 0,
        orderDate: $('#OrderDate').val(),
        customerName: $('#CustomerName').val(),
        orderDetails: orderDetails
    };
    $.ajax({
        url: "/Order/upsert",
        type: "POST",
        contentType: "application/json;charset=utf-8",
        dataType: "json",
        data: JSON.stringify(orderDetail),
        success: function (result) {
            window.location.reload();
        },
        error: function (errormessage) {
            alert(errormessage.responseText);
        }
    });
}

// Function for getting the Data Based upon Order Id
// Reference - https://stackoverflow.com/questions/44127872/convert-array-of-objects-into-html-table-with-jquery-or-javascript
function getbyID(btn) {
    var editId = btn.getAttribute('data-OrderId');
    $.ajax({
        url: "/Order/getbyID/" + editId,
        type: "GET",
        contentType: "application/json;charset=UTF-8",
        dataType: "json",
        success: function (result) {
            if (result == null || result == undefined) {
                alert("result is null");
                return;
            }

            $('#OrderId').val(result.orderId);
            $('#OrderDate').val(result.orderDate);
            $('#CustomerName').val(result.customerName);
            $('#tbl_body').empty();
            i = 1
            result.orderDetailDto.forEach(function (item) {
                var data = "<tr><td><span>" + i + ".</span></td><input type='hidden' id='OrderDetailId' name='Id' value="+ item.orderDetailId + " placeholder='Id' disabled='disabled' /><td><select id='ddlCatagory_" + item.orderDetailId + "' name='catagory' class='form-select form-select-sm' data-row-id=" + item.orderDetailId + " onchange='handleCategoryddlChange(this)'><option value='0'>Select Catagory</option></select></td><td><select id='ddlItem_" + item.orderDetailId + "' name='item' class='form-select form-select-sm' data-row-id=" + item.orderDetailId + " onchange='handleItemddlChange(this)' ><option value='0'>Select Item</option></select></td><td><input type='number' id='Rate_" + item.orderDetailId + "' class='form-control form-control-sm' name='rate' disabled='disabled' /></td><td><input type='number' id='Quantity_" + item.orderDetailId + "' class='form-control form-control-sm' name='quantity' value=" + item.quantity + " data-row-id=" + item.orderDetailId + " onkeyup='CalculateTotal(this)' /> </td><td><input type='number' id='ItemTotal_" + item.orderDetailId + "' class='form-control form-control-sm' name='itemTotal' disabled='disabled' value=" + item.itemTotal + " /></td></tr>";
                $('#tbl_body').append(data);
                BindCategory(item.orderDetailId, item.categoryId);
                Binditem(item.categoryId, item.orderDetailId, item.itemId)
                $('#Rate_' + item.orderDetailId).val(item.itemTotal);
                $('#ItemTotal_' + item.orderDetailId).val(item.itemTotal);
                i++;
            });
            $('#btnUpdate').show();
            $('#btnAdd').hide();
        },
        error: function (errormessage) {
            alert(errormessage.responseText);
        }
    });
    return false;
}

// Function for updating employee's record
function Update() {
    var res = notvalidate();
    if (res) {
        $('#error').show();
        $('#error').html(res);
        return;
    }
    else {
        $('#error').hide();
    }
    var orderDetails = getAllValues()
    var orderDetail = {
        id: parseInt($('#OrderId').val()) || 0,
        orderDate: $('#OrderDate').val(),
        customerName: $('#CustomerName').val(),
        orderDetails: orderDetails
    };
    $.ajax({
        url: "/Order/upsert",
        data: JSON.stringify(orderDetail),
        type: "POST",
        contentType: "application/json;charset=utf-8",
        dataType: "json",
        success: function (result) {
            window.location.reload();
        },
        error: function (errormessage) {
            alert(errormessage.responseText);
        }
    });
}

// Function for deleting employee's record
function Delele() {
    if (!deleteId) return;
        $.ajax({
            url: "/Order/Delete/" + deleteId,
            type: "POST",
            contentType: "application/json;charset=UTF-8",
            dataType: "json",
            success: function (result) {
                window.location.reload();
            },
            error: function (errormessage) {
                alert(errormessage.responseText);
            }
        });
}

// Function for clearing the textboxes
function clearModal() {
    $('#OrderId').val("");
    $('#OrderDate').val("");
    $('#CustomerName').val("");
    $('#tbl_body').empty();
    $('#btnUpdate').hide();
}

function notvalidate() {
    var orderDate = $('#OrderDate').val();
    var customerName = $('#CustomerName').val();
    if (!orderDate) {
        return 'Please select orderDate';
    }
    else if (!customerName) {
        return 'Please Enter Customer Name';
    } else {
        return;
    }
}
function BindCategory(row, selected) {
    $('#Rate_' + row).val('');
    $('#ItemTotal_' + row).val('');
    $.ajax({
        type: "POST", url: "Order/GetCatagory", dataType: "json", contentType: "application/json", success: function (res) {
            $.each(res, function (data, value) {

                $("#ddlCatagory_" + row).append($("<option></option>").val(value.categoryId).html(value.categoryName));
                if (selected != undefined && selected == value.categoryId) {
                    $("#ddlCatagory_" + row).val(selected);
                }
            })
        }

    });
}
function Binditem(Id, row, selected) {
    $("#ddlItem_" + row).empty();
    $("#ddlItem_" + row).append($("<option></option>").val(0).html('Select Item'));
    $("#Rate_" + row).val('');
    $("#ItemTotal_" + row).val('');
    $.ajax({
        type: "POST", url: "Order/GetItem/" + Id, dataType: "json", contentType: "application/json", success: function (res) {
            $.each(res, function (data, value) {

                $("#ddlItem_" + row).append($("<option></option>").val(value.itemId).html(value.itemName));
                if (selected != undefined && selected == value.itemId) {
                    $("#ddlItem_" + row).val(selected);
                }
            })
        }

    });
}

function BindRate(Id, row) {
    $.ajax({
        type: "POST", url: "Order/GetRate/" + Id, dataType: "json", contentType: "application/json", success: function (res) {
            var price = res != null ? res.price : 0;
            $("#Rate_" + row).val(price)
            CalculateTotal($('#Quantity_' + row)[0]);
        }

    });
}

function getAllValues() {

    let result = [];

    $("table tbody tr").each(function () {
        var allValues = {};
        $(this).find("input ,select").each(function (index) {

            const fieldName = $(this).attr("name");
            const val = $(this).val();
            if (!val || val === '0')
                return;

            allValues[fieldName] = val;
        });
        if (!$.isEmptyObject(allValues))
        result.push(allValues);
    })
    console.log(result);
    return result;

}

function handleCategoryddlChange(ddl) {
    if (ddl != undefined) {
        var rownum = ddl.getAttribute('data-row-id');        
        Binditem(parseInt(ddl.value), rownum);
    }
}
function handleItemddlChange(ddl) {
    if (ddl != undefined) {
        var rownum = ddl.getAttribute('data-row-id');
        BindRate(parseInt(ddl.value), rownum);
    }
}

function CalculateTotal(input) {
    if (input != undefined) {
        var rownum = input.getAttribute('data-row-id');
        var qty = parseInt(input.value);
        var price = $('#Rate_' + rownum).val();
        $('#ItemTotal_' + rownum).val(qty * price);
    }
}
