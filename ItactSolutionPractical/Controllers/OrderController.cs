using ItactSolutionPractical.Data;
using ItactSolutionPractical.Models.DTOs;
using ItactSolutionPractical.Models.Entities;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ItactSolutionPractical.Controllers
{
    public class OrderController(ItactDbContext itactDb) : Controller
    {
        private readonly ItactDbContext _context = itactDb;
        public IActionResult Index()
        {
            return View();
        }

        [HttpPost]
        public IActionResult OrderDetails()
        {
            try
            {
                var draw = HttpContext.Request.Form["draw"].FirstOrDefault();
                var start = Request.Form["start"].FirstOrDefault();
                var length = Request.Form["length"].FirstOrDefault();
                var searchValue = Request.Form["search[value]"].FirstOrDefault();

                int pageSize = length != null ? Convert.ToInt32(length) : 0;
                int skip = start != null ? Convert.ToInt32(start) : 0;
                
                var query = _context.Orders.AsQueryable();

                int recordsTotal = query.Count();

                if (!string.IsNullOrWhiteSpace(searchValue))
                {
                    query = query.Where(x =>
                        x.CustomerName.Contains(searchValue) ||
                        x.OrderTotal.ToString().Contains(searchValue) ||
                        x.OrderId.ToString().Contains(searchValue) ||
                        x.OrderDate.ToString().Contains(searchValue)
                    );
                }

                int recordsFiltered = query.Count();

                var orderDetail = query.AsNoTracking()
                    .OrderBy(x => x.OrderId)
                    .Skip(skip)
                    .Take(pageSize)
                    .Select(x => new OrderDtoResponse
                    {
                        OrderNo = x.OrderId,
                        OrderTotal = x.OrderTotal,
                        OrderDate = x.OrderDate.ToString("MM/dd/yyyy"),
                        CustomerName = x.CustomerName
                    })
                    .ToList();

                return Json(new
                {
                    draw,
                    recordsTotal,  
                    recordsFiltered,
                    data = orderDetail,
                    error = ""
                });

            }
            catch (Exception)
            {
                throw;
            }
        }

        public IActionResult GetbyID(int ID)
        {
            try
            {
                var order = _context.Orders
            .Include(o => o.orderDetails)
            .ThenInclude(od => od.Item)
            .FirstOrDefault(x => x.OrderId == ID);

                if (order == null)
                    return NotFound();

                var details = new OrderDetailDtoResponse
                {
                    OrderId = order.OrderId,
                    OrderDate = order.OrderDate.ToString("yyyy-MM-dd"),
                    CustomerName = order.CustomerName,
                    OrderDetailDto = order.orderDetails.Select(d => new OrderDetailDto
                    {
                        CategoryId = d.Item.CategoryId,
                        ItemId = d.ItemId,
                        ItemTotal = (int)d.ItemTotal,
                        Quantity = d.Quatity,
                        Rate = (int)d.Price,
                        OrderDetailId = d.OrderDetailId
                    }).ToList()
                };
                return Json(details);
            }
            catch (Exception ex)
            {
            return Json(ex.Message);

            }
        }

        [HttpPost]
        public async Task<IActionResult> Upsert([FromBody] OrderRequest orderDetail)
        {
            try
            {

                if (orderDetail is null)
                    throw new Exception("Orders are null");

                var detailList = orderDetail.OrderDetails;

                if (detailList.Count == 0)
                    throw new Exception("OrdersDetail are null");

                if (string.IsNullOrWhiteSpace(orderDetail.CustomerName))
                    throw new Exception("CustomerName Is required");

                if (orderDetail.Id == 0)
                {
                    Order orderdetail = new()
                    {
                        CustomerName = orderDetail.CustomerName,
                        OrderDate = orderDetail.OrderDate,
                        OrderTotal = detailList.Sum(x => x.ItemTotal)
                    };
                    await _context.AddAsync(orderdetail);
                    await _context.SaveChangesAsync();

                    List<OrderDetail> orderDetailList = [.. detailList.Select(x => new OrderDetail()
                    {
                        ItemId = x.Item,
                        OrderId = orderdetail.OrderId,
                        Price = x.Rate,
                        Quatity = x.Quantity,
                        ItemTotal = x.ItemTotal,
                        CreatedOn = DateTime.Now,
                    })];

                    if (orderDetailList.Count != 0)
                    {
                        await _context.AddRangeAsync(orderDetailList);
                        await _context.SaveChangesAsync();
                    }
                }
                else
                {
                    var order = _context.Orders
                        .Include(i => i.orderDetails)
                        .FirstOrDefault(f => f.OrderId == orderDetail.Id);
                    if (order == null)
                        return Json("order Not found");

                    order.CustomerName = orderDetail.CustomerName;
                    order.OrderDate = orderDetail.OrderDate;
                    order.OrderTotal = orderDetail.OrderDetails.Sum(s => s.ItemTotal);

                    var existingDetailds = order.orderDetails.Select(c => c.OrderDetailId).ToList();
                    var newDetailds = orderDetail.OrderDetails.Select(c => c.Id).ToList();

                    var orderDetailsToDelete = order.orderDetails
                        .Where(c => !newDetailds.Contains(c.OrderDetailId))
                        .ToList();
                    _context.OrderDetails.RemoveRange(orderDetailsToDelete);

                    foreach (var detail in orderDetail.OrderDetails)
                    {
                        if (detail.Id == 0)
                        {
                            order.orderDetails.Add(new OrderDetail
                            {
                                Price = detail.Rate,
                                ItemId = detail.Item,
                                ItemTotal = detail.ItemTotal,
                                Quatity = detail.Quantity,
                            });
                        }
                        else
                        {
                            var existingdetail = order.orderDetails.FirstOrDefault(c => c.OrderDetailId == detail.Id);
                            if (existingdetail != null)
                            {
                                existingdetail.Price = detail.Rate;
                                existingdetail.ItemId = detail.Item;
                                existingdetail.ItemTotal = detail.ItemTotal;
                                existingdetail.Quatity = detail.Quantity;

                            }
                        }
                    }
                }
                _context.SaveChanges();

                return Json("Success");

            }
            catch (Exception ex)
            {
                return Json(ex.Message);
            }
        }
        public async Task<IActionResult> Delete(int Id)
        {
            try
            {
                if (Id == 0)
                    throw new Exception("Id Not Foud");

                var detail = await _context.Orders.Include(i => i.orderDetails).FirstOrDefaultAsync(x => x.OrderId == Id) ?? throw new Exception("Detail not found");
                var add = _context.Remove(detail);
                await _context.SaveChangesAsync();
                return Json("Success");
            }
            catch (Exception ex)
            {
                return Json(ex);
            }
        }

        public IActionResult GetCatagory()
        {
            var Categories = _context.Categories.AsNoTracking().Select(x => new { x.CategoryId, x.CategoryName }).ToList();
            return Json(Categories);
        }
        public IActionResult GetItem(int Id)
        {
            var Items = _context.Items.AsNoTracking().Where(x => x.CategoryId == Id).Select(x => new { x.ItemId, x.ItemName }).ToList();
            return Json(Items);
        }

        public IActionResult GetRate(int Id)
        {
            var Items = _context.Items.AsNoTracking().Where(x => x.ItemId == Id).Select(x => new { x.Price }).FirstOrDefault();
            return Json(Items);
        }
    }
}
