// Please see documentation at https://learn.microsoft.com/aspnet/core/client-side/bundling-and-minification
// for details on configuring this project to bundle and minify static web assets.

// Write your JavaScript code.
//referance - https://www.c-sharpcorner.com/article/pagination-in-mvc-with-jquery-datatable/
function loadData() {
    $.ajax({
        type: "POST",
        url: "/Order/OrderDetails",
        data: '{}',
        contentType: "application/json; charset=utf-8",
        dataType: "json",
        success: OnSuccess,
        failure: function (response) {
            alert(response.d);
        },
        error: function (response) {
            alert(response.d);
        }
    });
};
function OnSuccess(response) {
    $("#tblOrderDetail").DataTable(
        {
            bLengthChange: true,
            lengthMenu: [[5, 10, -1], [5, 10, "All"]],
            bFilter: true,
            bSort: true,
            bPaginate: true,
            data: response,
            columns: [
                { 'data': 'orderNo' },
                { 'data': 'orderDate' },
                { 'data': 'orderTotal' },
                { 'data': 'customerName' },
            ]
        });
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

// Function for getting the Data Based upon Employee ID
function getbyID(EmpID) {
    $('#ItemTotal').css('border-color', 'lightgrey');
    $('#Rate').css('border-color', 'lightgrey');
    $.ajax({
        url: "/Order/getbyID/" + EmpID,
        type: "GET",
        contentType: "application/json;charset=UTF-8",
        dataType: "json",
        success: function (result) {
            $('#OrderId').val(result.OrderDetailId);
            $('#OrderDate').val(result.OrderDate);
            $('#CustomerName').val(result.Order.CustomerName);
            $('#Rate').val(result.Price);
            $('#Quantity').val(result.Quatity);
            $('#ItemTotal').val(result.ItemTotal);

            $('#myModal').modal('show');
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
    //var res = validate();
    //if (res == false) {
    //    return false;
    //}
    var ordObj = {
        Id: $('#OrderId').val(),
        OrderDate: $('#OrderDate').val(),
        CustomerName: $('#CustomerName').val(),
        Item: $('#Item').val(),
        Rate: $('#Rate').val(),
        Quantity: $('#Quantity').val(),
        ItemTotal: $('#ItemTotal').val()
    };
    $.ajax({
        url: "/Order/upsert",
        data: JSON.stringify(ordObj),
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
function Delele(ID) {
    var ans = confirm("Are you sure you want to delete this Record?");
    if (ans) {
        $.ajax({
            url: "/Order/Delete/" + ID,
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
}

// Function for clearing the textboxes
function clearTextBox() {
    $('#OrderId').val("");
    $('#OrderDate').val("");
    $('#CustomerName').val("");
    $('#Catagory').val("");
    $('#Rate').val("");
    $('#Quantity').val("");
    $('#ItemTotal').val("");
    $('#btnUpdate').hide();
    $('#btnAdd').show();
    $('#ItemTotal').css('border-color', 'lightgrey');
    $('#Rate').css('border-color', 'lightgrey');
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
function BindCategory(row) {
    $.ajax({
        type: "POST", url: "Order/GetCatagory", dataType: "json", contentType: "application/json", success: function (res) {
            $.each(res, function (data, value) {

                $("#ddlCatagory_" + row).append($("<option></option>").val(value.categoryId).html(value.categoryName));
            })
        }

    });
}
function Binditem(Id, row) {
    $("#ddlItem_" + row).empty();
    $("#ddlItem_" + row).append($("<option></option>").val(0).html('Select Item'));
    $("#Rate_" + row).val('');
    $.ajax({
        type: "POST", url: "Order/GetItem/" + Id, dataType: "json", contentType: "application/json", success: function (res) {
            $.each(res, function (data, value) {

                $("#ddlItem_" + row).append($("<option></option>").val(value.itemId).html(value.itemName));
            })
        }

    });
}

function BindRate(Id, row) {
    $.ajax({
        type: "POST", url: "Order/GetRate/" + Id, dataType: "json", contentType: "application/json", success: function (res) {
            var price = res != null ? res.price : 0;
            $("#Rate_" + row).val(price)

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
