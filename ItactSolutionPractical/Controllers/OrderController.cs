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
                    .Select(x => new OrderDetailDtoResponse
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
            var details = _context.OrderDetails.FirstOrDefault(x => x.OrderDetailId.Equals(ID));
            return Json(details);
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
                //else
                //{
                //    if ( !await Exist(orderDetail.Id))
                //        throw new Exception("Detail not found");
                //    else
                //    {
                //        OrderDetail orderdetail = new()
                //        {
                //            OrderDetailId = orderDetail.Id,
                //            ItemId = orderDetail.Item,
                //            ItemTotal = orderDetail.ItemTotal,
                //            Price = orderDetail.Rate,
                //            Quatity = orderDetail.Quantity,
                //        };
                //    _context.Update(orderdetail);
                //    }
                //}

                return Json("Success");

            }
            catch (Exception ex)
            {
                return Json(ex.Message);
            }
        }
        public async Task<IActionResult> Delete(OrderDetailDtoRequest orderDetail)
        {
            try
            {
                if (orderDetail.Id == 0)
                    throw new Exception("Id Not Foud");

                var detail = await _context.OrderDetails.FirstOrDefaultAsync(x => x.OrderDetailId == orderDetail.Id) ?? throw new Exception("Detail not found");
                var add = _context.Remove(detail);
                await _context.SaveChangesAsync();
            }
            catch (Exception ex)
            {
                Json(ex);
            }
            return Json("Success");
        }

        public async Task<bool> Exist(int Id)
        {
            return await _context.OrderDetails.AsNoTracking().AnyAsync(x => x.OrderDetailId == Id);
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
