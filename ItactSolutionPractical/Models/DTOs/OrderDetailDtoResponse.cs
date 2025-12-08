namespace ItactSolutionPractical.Models.DTOs
{
    public class OrderDetailDtoResponse
    {
        public int OrderId { get; set; }
        public string OrderDate { get; set; }
        public string CustomerName { get; set; }
        public List<OrderDetailDto> OrderDetailDto { get; set; }
    }

    public class OrderDetailDto
    {
        public int OrderDetailId  { get; set; }
        public int CategoryId  { get; set; }
        public int ItemId  { get; set; }
        public int Quantity  { get; set; }
        public int Rate { get; set; }
        public int ItemTotal  { get; set; }
    }
}
