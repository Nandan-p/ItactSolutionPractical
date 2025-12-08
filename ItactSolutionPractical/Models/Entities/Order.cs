using System.ComponentModel.DataAnnotations;

namespace ItactSolutionPractical.Models.Entities
{
    public class Order : Auditable
    {
        [Key]
        public int OrderId { get; set; }
        public string CustomerName { get; set; }
        public DateTime OrderDate { get; set; }
        public decimal OrderTotal { get; set; }

        public virtual ICollection<OrderDetail> orderDetails { get; set; }
    }
}
