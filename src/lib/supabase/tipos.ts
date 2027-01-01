export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      backups: {
        Row: {
          criado_em: string
          erro: string | null
          id: string
          situacao: Database["public"]["Enums"]["situacao_backup"]
        }
        ComputedFields: never
        Insert: {
          criado_em?: string
          erro?: string | null
          id?: string
          situacao: Database["public"]["Enums"]["situacao_backup"]
        }
        Update: {
          criado_em?: string
          erro?: string | null
          id?: string
          situacao?: Database["public"]["Enums"]["situacao_backup"]
        }
        Relationships: []
      }
      categorias: {
        Row: {
          evento_id: string
          icone: string
          id: string
          nome: string
          ordem: number
        }
        ComputedFields: never
        Insert: {
          evento_id: string
          icone: string
          id?: string
          nome: string
          ordem?: number
        }
        Update: {
          evento_id?: string
          icone?: string
          id?: string
          nome?: string
          ordem?: number
        }
        Relationships: [
          {
            foreignKeyName: "categorias_evento_id_fkey"
            columns: ["evento_id"]
            isOneToOne: false
            referencedRelation: "eventos"
            referencedColumns: ["id"]
          },
        ]
      }
      cobrancas: {
        Row: {
          cobrado_em: string
          cobrado_por: string
          comanda_id: string
          desfeito_em: string | null
          desfeito_por: string | null
          id: string
          saldo_centavos: number
        }
        ComputedFields: never
        Insert: {
          cobrado_em?: string
          cobrado_por: string
          comanda_id: string
          desfeito_em?: string | null
          desfeito_por?: string | null
          id?: string
          saldo_centavos: number
        }
        Update: {
          cobrado_em?: string
          cobrado_por?: string
          comanda_id?: string
          desfeito_em?: string | null
          desfeito_por?: string | null
          id?: string
          saldo_centavos?: number
        }
        Relationships: [
          {
            foreignKeyName: "cobrancas_cobrado_por_fkey"
            columns: ["cobrado_por"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cobrancas_comanda_id_fkey"
            columns: ["comanda_id"]
            isOneToOne: false
            referencedRelation: "comandas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cobrancas_desfeito_por_fkey"
            columns: ["desfeito_por"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
        ]
      }
      comandas: {
        Row: {
          criado_em: string
          evento_id: string
          familia_id: string | null
          id: string
          titular_id: string
        }
        ComputedFields: never
        Insert: {
          criado_em?: string
          evento_id: string
          familia_id?: string | null
          id?: string
          titular_id: string
        }
        Update: {
          criado_em?: string
          evento_id?: string
          familia_id?: string | null
          id?: string
          titular_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "comandas_evento_id_familia_id_fkey"
            columns: ["evento_id", "familia_id"]
            isOneToOne: false
            referencedRelation: "familias"
            referencedColumns: ["evento_id", "id"]
          },
          {
            foreignKeyName: "comandas_evento_id_fkey"
            columns: ["evento_id"]
            isOneToOne: false
            referencedRelation: "eventos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comandas_evento_id_titular_id_fkey"
            columns: ["evento_id", "titular_id"]
            isOneToOne: false
            referencedRelation: "participantes"
            referencedColumns: ["evento_id", "id"]
          },
        ]
      }
      configuracoes_pix: {
        Row: {
          atualizado_em: string
          atualizado_por: string
          banco: string
          chave: string
          cidade: string
          id: boolean
          recebedor: string
        }
        ComputedFields: never
        Insert: {
          atualizado_em?: string
          atualizado_por: string
          banco: string
          chave: string
          cidade: string
          id?: boolean
          recebedor: string
        }
        Update: {
          atualizado_em?: string
          atualizado_por?: string
          banco?: string
          chave?: string
          cidade?: string
          id?: boolean
          recebedor?: string
        }
        Relationships: [
          {
            foreignKeyName: "configuracoes_pix_atualizado_por_fkey"
            columns: ["atualizado_por"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
        ]
      }
      contatos: {
        Row: {
          participante_id: string
          whatsapp: string
        }
        ComputedFields: never
        Insert: {
          participante_id: string
          whatsapp: string
        }
        Update: {
          participante_id?: string
          whatsapp?: string
        }
        Relationships: [
          {
            foreignKeyName: "contatos_participante_id_fkey"
            columns: ["participante_id"]
            isOneToOne: true
            referencedRelation: "participantes"
            referencedColumns: ["id"]
          },
        ]
      }
      contatos_devolucao: {
        Row: {
          chave_pix: string
          devolucao_id: string
          nome: string
          whatsapp: string
        }
        ComputedFields: never
        Insert: {
          chave_pix: string
          devolucao_id: string
          nome: string
          whatsapp: string
        }
        Update: {
          chave_pix?: string
          devolucao_id?: string
          nome?: string
          whatsapp?: string
        }
        Relationships: [
          {
            foreignKeyName: "contatos_devolucao_devolucao_id_fkey"
            columns: ["devolucao_id"]
            isOneToOne: true
            referencedRelation: "devolucoes"
            referencedColumns: ["id"]
          },
        ]
      }
      devolucoes: {
        Row: {
          comanda_id: string | null
          concluido_em: string | null
          concluido_por: string | null
          criado_em: string
          evento_id: string
          forma: Database["public"]["Enums"]["forma_pagamento"]
          id: string
          operacao_id: string
          registrado_por: string
          situacao: Database["public"]["Enums"]["situacao_devolucao"]
          turno_id: string | null
          valor_centavos: number
          venda_id: string | null
        }
        ComputedFields: never
        Insert: {
          comanda_id?: string | null
          concluido_em?: string | null
          concluido_por?: string | null
          criado_em?: string
          evento_id: string
          forma: Database["public"]["Enums"]["forma_pagamento"]
          id?: string
          operacao_id: string
          registrado_por: string
          situacao: Database["public"]["Enums"]["situacao_devolucao"]
          turno_id?: string | null
          valor_centavos: number
          venda_id?: string | null
        }
        Update: {
          comanda_id?: string | null
          concluido_em?: string | null
          concluido_por?: string | null
          criado_em?: string
          evento_id?: string
          forma?: Database["public"]["Enums"]["forma_pagamento"]
          id?: string
          operacao_id?: string
          registrado_por?: string
          situacao?: Database["public"]["Enums"]["situacao_devolucao"]
          turno_id?: string | null
          valor_centavos?: number
          venda_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "devolucoes_concluido_por_fkey"
            columns: ["concluido_por"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "devolucoes_evento_id_comanda_id_fkey"
            columns: ["evento_id", "comanda_id"]
            isOneToOne: false
            referencedRelation: "comandas"
            referencedColumns: ["evento_id", "id"]
          },
          {
            foreignKeyName: "devolucoes_evento_id_fkey"
            columns: ["evento_id"]
            isOneToOne: false
            referencedRelation: "eventos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "devolucoes_evento_id_turno_id_fkey"
            columns: ["evento_id", "turno_id"]
            isOneToOne: false
            referencedRelation: "turnos"
            referencedColumns: ["evento_id", "id"]
          },
          {
            foreignKeyName: "devolucoes_evento_id_venda_id_fkey"
            columns: ["evento_id", "venda_id"]
            isOneToOne: false
            referencedRelation: "vendas"
            referencedColumns: ["evento_id", "id"]
          },
          {
            foreignKeyName: "devolucoes_registrado_por_fkey"
            columns: ["registrado_por"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
        ]
      }
      eventos: {
        Row: {
          ativo: boolean
          criado_em: string
          fim: string
          id: string
          inicio: string
          modelo_mensagem: string | null
          nome: string
          teste: boolean
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          criado_em?: string
          fim: string
          id?: string
          inicio: string
          modelo_mensagem?: string | null
          nome: string
          teste?: boolean
        }
        Update: {
          ativo?: boolean
          criado_em?: string
          fim?: string
          id?: string
          inicio?: string
          modelo_mensagem?: string | null
          nome?: string
          teste?: boolean
        }
        Relationships: []
      }
      familias: {
        Row: {
          codigo: string
          evento_id: string
          id: string
        }
        ComputedFields: never
        Insert: {
          codigo: string
          evento_id: string
          id?: string
        }
        Update: {
          codigo?: string
          evento_id?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "familias_evento_id_fkey"
            columns: ["evento_id"]
            isOneToOne: false
            referencedRelation: "eventos"
            referencedColumns: ["id"]
          },
        ]
      }
      itens_venda: {
        Row: {
          evento_id: string
          id: string
          nome: string
          preco_centavos: number
          produto_id: string
          quantidade: number
          subtotal_centavos: number
          venda_id: string
        }
        ComputedFields: never
        Insert: {
          evento_id: string
          id?: string
          nome: string
          preco_centavos: number
          produto_id: string
          quantidade: number
          subtotal_centavos?: never
          venda_id: string
        }
        Update: {
          evento_id?: string
          id?: string
          nome?: string
          preco_centavos?: number
          produto_id?: string
          quantidade?: number
          subtotal_centavos?: never
          venda_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "itens_venda_evento_id_produto_id_fkey"
            columns: ["evento_id", "produto_id"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["evento_id", "id"]
          },
          {
            foreignKeyName: "itens_venda_evento_id_venda_id_fkey"
            columns: ["evento_id", "venda_id"]
            isOneToOne: false
            referencedRelation: "vendas"
            referencedColumns: ["evento_id", "id"]
          },
        ]
      }
      pagamentos: {
        Row: {
          cancelado_em: string | null
          cancelado_por: string | null
          comanda_id: string
          criado_em: string
          evento_id: string
          forma: Database["public"]["Enums"]["forma_pagamento"]
          id: string
          motivo_cancelamento: string | null
          operacao_id: string | null
          registrado_por: string
          turno_id: string | null
          valor_centavos: number
          venda_id: string | null
        }
        ComputedFields: never
        Insert: {
          cancelado_em?: string | null
          cancelado_por?: string | null
          comanda_id: string
          criado_em?: string
          evento_id: string
          forma: Database["public"]["Enums"]["forma_pagamento"]
          id?: string
          motivo_cancelamento?: string | null
          operacao_id?: string | null
          registrado_por: string
          turno_id?: string | null
          valor_centavos: number
          venda_id?: string | null
        }
        Update: {
          cancelado_em?: string | null
          cancelado_por?: string | null
          comanda_id?: string
          criado_em?: string
          evento_id?: string
          forma?: Database["public"]["Enums"]["forma_pagamento"]
          id?: string
          motivo_cancelamento?: string | null
          operacao_id?: string | null
          registrado_por?: string
          turno_id?: string | null
          valor_centavos?: number
          venda_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pagamentos_cancelado_por_fkey"
            columns: ["cancelado_por"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pagamentos_evento_id_comanda_id_fkey"
            columns: ["evento_id", "comanda_id"]
            isOneToOne: false
            referencedRelation: "comandas"
            referencedColumns: ["evento_id", "id"]
          },
          {
            foreignKeyName: "pagamentos_evento_id_fkey"
            columns: ["evento_id"]
            isOneToOne: false
            referencedRelation: "eventos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pagamentos_evento_id_turno_id_fkey"
            columns: ["evento_id", "turno_id"]
            isOneToOne: false
            referencedRelation: "turnos"
            referencedColumns: ["evento_id", "id"]
          },
          {
            foreignKeyName: "pagamentos_evento_id_venda_id_fkey"
            columns: ["evento_id", "venda_id"]
            isOneToOne: false
            referencedRelation: "vendas"
            referencedColumns: ["evento_id", "id"]
          },
          {
            foreignKeyName: "pagamentos_registrado_por_fkey"
            columns: ["registrado_por"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
        ]
      }
      participantes: {
        Row: {
          comanda_id: string
          criado_em: string
          evento_id: string
          familia_id: string
          id: string
          igreja: string
          nome: string
        }
        ComputedFields: never
        Insert: {
          comanda_id: string
          criado_em?: string
          evento_id: string
          familia_id: string
          id?: string
          igreja: string
          nome: string
        }
        Update: {
          comanda_id?: string
          criado_em?: string
          evento_id?: string
          familia_id?: string
          id?: string
          igreja?: string
          nome?: string
        }
        Relationships: [
          {
            foreignKeyName: "participantes_evento_id_comanda_id_fkey"
            columns: ["evento_id", "comanda_id"]
            isOneToOne: false
            referencedRelation: "comandas"
            referencedColumns: ["evento_id", "id"]
          },
          {
            foreignKeyName: "participantes_evento_id_familia_id_fkey"
            columns: ["evento_id", "familia_id"]
            isOneToOne: false
            referencedRelation: "familias"
            referencedColumns: ["evento_id", "id"]
          },
          {
            foreignKeyName: "participantes_evento_id_fkey"
            columns: ["evento_id"]
            isOneToOne: false
            referencedRelation: "eventos"
            referencedColumns: ["id"]
          },
        ]
      }
      perfis: {
        Row: {
          ativo: boolean
          criado_em: string
          id: string
          nome: string
          papel: Database["public"]["Enums"]["papel_usuario"]
          usuario: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          criado_em?: string
          id: string
          nome: string
          papel: Database["public"]["Enums"]["papel_usuario"]
          usuario: string
        }
        Update: {
          ativo?: boolean
          criado_em?: string
          id?: string
          nome?: string
          papel?: Database["public"]["Enums"]["papel_usuario"]
          usuario?: string
        }
        Relationships: []
      }
      produtos: {
        Row: {
          ativo: boolean
          categoria_id: string
          criado_em: string
          disponivel: boolean
          evento_id: string
          id: string
          nome: string
          preco_centavos: number
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          categoria_id: string
          criado_em?: string
          disponivel?: boolean
          evento_id: string
          id?: string
          nome: string
          preco_centavos: number
        }
        Update: {
          ativo?: boolean
          categoria_id?: string
          criado_em?: string
          disponivel?: boolean
          evento_id?: string
          id?: string
          nome?: string
          preco_centavos?: number
        }
        Relationships: [
          {
            foreignKeyName: "produtos_evento_id_categoria_id_fkey"
            columns: ["evento_id", "categoria_id"]
            isOneToOne: false
            referencedRelation: "categorias"
            referencedColumns: ["evento_id", "id"]
          },
          {
            foreignKeyName: "produtos_evento_id_fkey"
            columns: ["evento_id"]
            isOneToOne: false
            referencedRelation: "eventos"
            referencedColumns: ["id"]
          },
        ]
      }
      retiradas: {
        Row: {
          cancelado_em: string | null
          cancelado_por: string | null
          criado_em: string
          id: string
          motivo: string
          motivo_cancelamento: string | null
          operacao_id: string
          registrado_por: string
          turno_id: string
          valor_centavos: number
        }
        ComputedFields: never
        Insert: {
          cancelado_em?: string | null
          cancelado_por?: string | null
          criado_em?: string
          id?: string
          motivo: string
          motivo_cancelamento?: string | null
          operacao_id: string
          registrado_por: string
          turno_id: string
          valor_centavos: number
        }
        Update: {
          cancelado_em?: string | null
          cancelado_por?: string | null
          criado_em?: string
          id?: string
          motivo?: string
          motivo_cancelamento?: string | null
          operacao_id?: string
          registrado_por?: string
          turno_id?: string
          valor_centavos?: number
        }
        Relationships: [
          {
            foreignKeyName: "retiradas_cancelado_por_fkey"
            columns: ["cancelado_por"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "retiradas_registrado_por_fkey"
            columns: ["registrado_por"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "retiradas_turno_id_fkey"
            columns: ["turno_id"]
            isOneToOne: false
            referencedRelation: "turnos"
            referencedColumns: ["id"]
          },
        ]
      }
      turnos: {
        Row: {
          aberto_em: string
          contado_centavos: number | null
          dia: string
          esperado_centavos: number | null
          evento_id: string
          fechado_em: string | null
          fechado_por: string | null
          id: string
          numero: number
          operacao_id: string
          troco_inicial_centavos: number
          vendedor_id: string
        }
        ComputedFields: never
        Insert: {
          aberto_em?: string
          contado_centavos?: number | null
          dia?: never
          esperado_centavos?: number | null
          evento_id: string
          fechado_em?: string | null
          fechado_por?: string | null
          id?: string
          numero: number
          operacao_id: string
          troco_inicial_centavos: number
          vendedor_id: string
        }
        Update: {
          aberto_em?: string
          contado_centavos?: number | null
          dia?: never
          esperado_centavos?: number | null
          evento_id?: string
          fechado_em?: string | null
          fechado_por?: string | null
          id?: string
          numero?: number
          operacao_id?: string
          troco_inicial_centavos?: number
          vendedor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "turnos_evento_id_fkey"
            columns: ["evento_id"]
            isOneToOne: false
            referencedRelation: "eventos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "turnos_fechado_por_fkey"
            columns: ["fechado_por"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "turnos_vendedor_id_fkey"
            columns: ["vendedor_id"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
        ]
      }
      vendas: {
        Row: {
          cancelado_em: string | null
          cancelado_por: string | null
          comanda_id: string | null
          criado_em: string
          evento_id: string
          forma: Database["public"]["Enums"]["forma_pagamento"]
          id: string
          motivo_cancelamento: string | null
          operacao_id: string
          participante_id: string | null
          registrado_por: string
          total_centavos: number
          turno_id: string
        }
        ComputedFields: never
        Insert: {
          cancelado_em?: string | null
          cancelado_por?: string | null
          comanda_id?: string | null
          criado_em?: string
          evento_id: string
          forma: Database["public"]["Enums"]["forma_pagamento"]
          id?: string
          motivo_cancelamento?: string | null
          operacao_id: string
          participante_id?: string | null
          registrado_por: string
          total_centavos: number
          turno_id: string
        }
        Update: {
          cancelado_em?: string | null
          cancelado_por?: string | null
          comanda_id?: string | null
          criado_em?: string
          evento_id?: string
          forma?: Database["public"]["Enums"]["forma_pagamento"]
          id?: string
          motivo_cancelamento?: string | null
          operacao_id?: string
          participante_id?: string | null
          registrado_por?: string
          total_centavos?: number
          turno_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vendas_cancelado_por_fkey"
            columns: ["cancelado_por"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vendas_evento_id_comanda_id_fkey"
            columns: ["evento_id", "comanda_id"]
            isOneToOne: false
            referencedRelation: "comandas"
            referencedColumns: ["evento_id", "id"]
          },
          {
            foreignKeyName: "vendas_evento_id_fkey"
            columns: ["evento_id"]
            isOneToOne: false
            referencedRelation: "eventos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vendas_evento_id_participante_id_fkey"
            columns: ["evento_id", "participante_id"]
            isOneToOne: false
            referencedRelation: "participantes"
            referencedColumns: ["evento_id", "id"]
          },
          {
            foreignKeyName: "vendas_evento_id_turno_id_fkey"
            columns: ["evento_id", "turno_id"]
            isOneToOne: false
            referencedRelation: "turnos"
            referencedColumns: ["evento_id", "id"]
          },
          {
            foreignKeyName: "vendas_registrado_por_fkey"
            columns: ["registrado_por"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      arquivar_produto: {
        Args: { p_arquivar: boolean; p_id: string }
        Returns: undefined
      }
      ativar_evento: { Args: { p_id: string }; Returns: undefined }
      cadastrar_participante: {
        Args: {
          p_id: string
          p_igreja: string
          p_nome: string
          p_whatsapp?: string
        }
        Returns: undefined
      }
      importar_participantes: {
        Args: { p_evento_id: string; p_linhas: Json }
        Returns: undefined
      }
      mudar_disponibilidade: {
        Args: { p_disponivel: boolean; p_id: string }
        Returns: undefined
      }
      ordenar_categorias: {
        Args: { p_evento_id: string; p_ids: string[] }
        Returns: undefined
      }
      salvar_categoria: {
        Args: {
          p_evento_id: string
          p_icone: string
          p_id: string
          p_nome: string
        }
        Returns: undefined
      }
      salvar_evento: {
        Args: {
          p_copiar_de?: string
          p_fim: string
          p_id: string
          p_inicio: string
          p_nome: string
          p_teste: boolean
        }
        Returns: undefined
      }
      salvar_participante: {
        Args: {
          p_comanda: string
          p_evento_id: string
          p_familia?: string
          p_id: string
          p_igreja: string
          p_nome: string
          p_whatsapp?: string
        }
        Returns: undefined
      }
      salvar_produto: {
        Args: {
          p_categoria_id: string
          p_disponivel: boolean
          p_evento_id: string
          p_id: string
          p_nome: string
          p_preco_centavos: number
        }
        Returns: undefined
      }
    }
    Enums: {
      forma_pagamento: "dinheiro" | "pix" | "conta"
      papel_usuario: "admin" | "vendedor"
      situacao_backup: "sucesso" | "erro"
      situacao_devolucao: "pendente" | "feita"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      forma_pagamento: ["dinheiro", "pix", "conta"],
      papel_usuario: ["admin", "vendedor"],
      situacao_backup: ["sucesso", "erro"],
      situacao_devolucao: ["pendente", "feita"],
    },
  },
} as const
